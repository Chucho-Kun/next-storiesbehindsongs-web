import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { albums, bands } from "@/db/schema";
import {
  ALLOWED_IMAGE_MIMES,
  MAX_INPUT_BYTES,
  processAlbumCover,
  sniffImageMime,
  type AllowedImageMime,
} from "@/lib/album-cover";
import { albumSlugify } from "@/lib/album-slug";
import { parseAlbumSources, type AlbumSource } from "@/lib/album-sources";
import { isUniqueViolation } from "@/lib/db-errors";
import {
  parseYouTubeSource,
  thumbnailVideoIdFromUrl,
} from "@/lib/youtube";

export const runtime = "nodejs";

const MAX_ROWS = 10;
const MAX_COVERS = 8;
const MAX_CONTEXT = 20_000;
const MAX_BODY_BYTES = 20 * 1024 * 1024;
const MAX_SLUG_ATTEMPTS = 5;
const OEMBED_TIMEOUT_MS = 5_000;
const NO_STORE = { "Cache-Control": "no-store" };

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

type ExistingAlbum = {
  id: number;
  slug: string;
  releaseDate: string;
  url: string;
  youtubeThumbnailId: string | null;
};

type PreparedRow = {
  index: number;
  id: number | null;
  name: string;
  year: number;
  url: string;
  youtubeThumbnailId: string | null;
  context: string;
  sources: AlbumSource[] | null;
  cover: { data: Buffer; mime: "image/webp" } | null;
  coverInput: Buffer | null;
  existing: ExistingAlbum | null;
};

type SavedAlbum = { id: number; slug: string; created: boolean };

function fail(status: number, error: string, field?: string) {
  return NextResponse.json(
    { error, ...(field ? { field } : {}) },
    { status, headers: NO_STORE },
  );
}

/** CSRF: Basic Auth viaja cross-site, así que exigimos cabecera propia y un
 * `Origin` same-origin antes de leer el cuerpo. */
function isCsrfRequest(request: NextRequest): boolean {
  if (request.headers.get("x-admin-request") !== "1") return false;

  const origin = request.headers.get("origin");
  if (!origin) return false;

  const allowed = new Set<string>();
  try {
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (site) allowed.add(new URL(site).origin);
  } catch {
    // Una variable mal formada no habilita ningún origen extra.
  }
  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    // Sin origen de petición solo queda NEXT_PUBLIC_SITE_URL.
  }

  return allowed.has(origin);
}

function normalizeContext(value: string): string {
  return value.replace(/\r\n?/g, "\n").trim();
}

/** oEmbed devuelve una miniatura de la playlist; guardamos solo el id del video. */
async function resolvePlaylistThumbnailId(playlistId: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OEMBED_TIMEOUT_MS);
  try {
    const target = encodeURIComponent(
      `https://www.youtube.com/playlist?list=${playlistId}`,
    );
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${target}&format=json`,
      { signal: controller.signal, cache: "no-store" },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as { thumbnail_url?: unknown };
    return thumbnailVideoIdFromUrl(data.thumbnail_url);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function pickSlug(base: string, used: Set<string>): string {
  for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS; attempt++) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  throw new HttpError(
    409,
    "Could not generate a unique album slug. Rename the album and try again.",
  );
}

async function parseRows(
  form: FormData,
  existingById: Map<number, ExistingAlbum>,
): Promise<PreparedRow[]> {
  const rawCount = String(form.get("albumCount") ?? "").trim();
  const albumCount = Number(rawCount);
  if (!Number.isInteger(albumCount) || albumCount < 1 || albumCount > MAX_ROWS) {
    throw new HttpError(400, `albumCount must be between 1 and ${MAX_ROWS}.`, "albumCount");
  }

  const rows: PreparedRow[] = [];
  const seenIds = new Set<number>();
  let coverCount = 0;

  for (let index = 0; index < albumCount; index++) {
    const prefix = `album_${index}`;

    const rawId = String(form.get(`${prefix}_id`) ?? "").trim();
    let id: number | null = null;
    if (rawId !== "") {
      id = Number(rawId);
      if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, "Invalid album id.", `${prefix}_id`);
      }
      if (seenIds.has(id)) {
        throw new HttpError(400, "The same album appears twice.", `${prefix}_id`);
      }
      seenIds.add(id);
    }

    const existing = id === null ? null : (existingById.get(id) ?? null);
    if (id !== null && !existing) {
      throw new HttpError(400, "Album does not belong to this band.", `${prefix}_id`);
    }

    const name = String(form.get(`${prefix}_name`) ?? "").trim();
    if (name.length < 1 || name.length > 255) {
      throw new HttpError(400, "Album name must be 1–255 characters.", `${prefix}_name`);
    }

    const year = Number(String(form.get(`${prefix}_year`) ?? "").trim());
    const maxYear = new Date().getUTCFullYear() + 1;
    if (!Number.isInteger(year) || year < 1900 || year > maxYear) {
      throw new HttpError(400, `Year must be between 1900 and ${maxYear}.`, `${prefix}_year`);
    }

    const rawUrl = String(form.get(`${prefix}_url`) ?? "").trim();
    const youtubeSource = parseYouTubeSource(rawUrl);
    if (youtubeSource) {
      // normaliza más abajo
    } else if (existing && rawUrl === existing.url) {
      // Una fila existente puede conservar una URL legacy inválida sin tocarla.
    } else {
      throw new HttpError(400, "Enter a valid YouTube video or playlist URL.", `${prefix}_url`);
    }
    const url = youtubeSource
      ? youtubeSource.kind === "playlist"
        ? `https://www.youtube.com/playlist?list=${youtubeSource.id}`
        : `https://www.youtube.com/watch?v=${youtubeSource.id}`
      : existing!.url;
    let youtubeThumbnailId: string | null = null;
    if (youtubeSource?.kind === "playlist") {
      youtubeThumbnailId =
        existing && existing.url === url && existing.youtubeThumbnailId
          ? existing.youtubeThumbnailId
          : await resolvePlaylistThumbnailId(youtubeSource.id);
    }

    const context = normalizeContext(String(form.get(`${prefix}_context`) ?? ""));
    if (context.length > MAX_CONTEXT) {
      throw new HttpError(400, `Context must be at most ${MAX_CONTEXT} characters.`, `${prefix}_context`);
    }

    const rawSources = String(form.get(`${prefix}_sources`) ?? "").trim();
    let sources: AlbumSource[] | null = null;
    if (rawSources !== "") {
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawSources);
      } catch {
        throw new HttpError(400, "Sources must be valid JSON.", `${prefix}_sources`);
      }
      const parsed = parseAlbumSources(parsedJson);
      if (!parsed.ok) {
        throw new HttpError(400, parsed.errors.join("; "), `${prefix}_sources`);
      }
      sources = parsed.value;
    }

    const coverValue = form.get(`${prefix}_cover`);
    let coverInput: Buffer | null = null;

    if (typeof coverValue !== "string" && coverValue !== null && coverValue.size > 0) {
      coverCount++;
      if (coverCount > MAX_COVERS) {
        throw new HttpError(413, `At most ${MAX_COVERS} new or replaced covers per save.`, `${prefix}_cover`);
      }
      if (coverValue.size > MAX_INPUT_BYTES) {
        throw new HttpError(413, "Each cover must be 2 MiB or smaller.", `${prefix}_cover`);
      }

      if (!ALLOWED_IMAGE_MIMES.includes(coverValue.type as AllowedImageMime)) {
        throw new HttpError(
          400,
          "Cover must be a JPEG, PNG, WebP or AVIF image.",
          `${prefix}_cover`,
        );
      }

      const buffer = Buffer.from(await coverValue.arrayBuffer());
      const detected = sniffImageMime(buffer);
      if (!detected || detected !== coverValue.type) {
        throw new HttpError(400, "Cover file content does not match its type.", `${prefix}_cover`);
      }
      coverInput = buffer;
    }

    if (id === null && !coverInput) {
      throw new HttpError(400, "A cover is required for a new album.", `${prefix}_cover`);
    }

    rows.push({
      index,
      id,
      name,
      year,
      url,
      youtubeThumbnailId,
      context,
      sources,
      cover: null,
      coverInput,
      existing,
    });
  }

  return rows;
}

export async function POST(request: NextRequest) {
  try {
    if (!isCsrfRequest(request)) {
      return fail(403, "Forbidden.");
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return fail(413, "Request body is too large.");
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return fail(400, "Invalid form data.");
    }

    const bandId = Number(String(form.get("bandId") ?? "").trim());
    if (!Number.isInteger(bandId) || bandId <= 0) {
      return fail(400, "Select a valid band.", "bandId");
    }

    const [band] = await db
      .select({ id: bands.id, slug: bands.slug })
      .from(bands)
      .where(eq(bands.id, bandId))
      .limit(1);
    if (!band) {
      return fail(400, "Band not found.", "bandId");
    }

    const existingRows = await db
      .select({
        id: albums.id,
        slug: albums.slug,
        releaseDate: albums.releaseDate,
        url: albums.url,
        youtubeThumbnailId: albums.youtubeThumbnailId,
      })
      .from(albums)
      .where(eq(albums.bandId, bandId));
    const existingById = new Map(existingRows.map((row) => [row.id, row]));

    const rows = await parseRows(form, existingById);

    for (const row of rows) {
      if (!row.coverInput) continue;
      try {
        row.cover = await processAlbumCover(row.coverInput);
      } catch {
        throw new HttpError(400, "The cover could not be processed.", `album_${row.index}_cover`);
      }
    }

    let saved: SavedAlbum[] | null = null;

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
      try {
        saved = await db.transaction(async (tx) => {
          const used = new Set(
            (
              await tx
                .select({ slug: albums.slug })
                .from(albums)
                .where(eq(albums.bandId, bandId))
            ).map((row) => row.slug),
          );

          const result: SavedAlbum[] = [];

          for (const row of rows) {
            if (row.id !== null && row.existing) {
              const sameYear = row.existing.releaseDate.slice(0, 4) === String(row.year);
              await tx
                .update(albums)
                .set({
                  name: row.name,
                  context: row.context,
                  sources: row.sources,
                  url: row.url,
                  youtubeThumbnailId: row.youtubeThumbnailId,
                  releaseDate: sameYear ? row.existing.releaseDate : `${row.year}-01-01`,
                  updatedAt: new Date(),
                  ...(row.cover
                    ? { coverData: row.cover.data, coverMime: row.cover.mime }
                    : {}),
                })
                .where(eq(albums.id, row.id));
              result.push({ id: row.id, slug: row.existing.slug, created: false });
              continue;
            }

            const slug = pickSlug(albumSlugify(row.name), used);
            const [inserted] = await tx
              .insert(albums)
              .values({
                bandId,
                slug,
                name: row.name,
                releaseDate: `${row.year}-01-01`,
                context: row.context,
                sources: row.sources,
                url: row.url,
                youtubeThumbnailId: row.youtubeThumbnailId,
                coverPath: "",
                coverData: row.cover!.data,
                coverMime: row.cover!.mime,
                updatedAt: new Date(),
              })
              .returning({ id: albums.id, slug: albums.slug });
            result.push({ id: inserted.id, slug: inserted.slug, created: true });
          }

          return result;
        });
        break;
      } catch (error) {
        if (isUniqueViolation(error) && attempt < MAX_SLUG_ATTEMPTS - 1) continue;
        if (isUniqueViolation(error)) {
          throw new HttpError(
            409,
            "Could not generate a unique album slug. Rename the album and try again.",
          );
        }
        throw error;
      }
    }

    if (!saved) {
      throw new HttpError(409, "Could not save the albums.");
    }

    revalidatePath(`/bands/${band.slug}/`);
    for (const album of saved) {
      revalidatePath(`/albums/${band.slug}/${album.slug}/`);
    }
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ saved }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof HttpError) {
      return fail(error.status, error.message, error.field);
    }
    console.error("POST /api/admin/albums failed", error);
    return fail(500, "Internal error");
  }
}
