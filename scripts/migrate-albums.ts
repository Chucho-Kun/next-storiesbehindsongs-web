import { and, eq, isNull, ne } from "drizzle-orm";
import sharp from "sharp";
import { db } from "../src/db";
import { albums } from "../src/db/schema";
import {
  MAX_INPUT_BYTES,
  processAlbumCover,
  sniffImageMime,
} from "../src/lib/album-cover";
import {
  normalizeLegacyYouTubeUrl,
  parseYouTubeSource,
} from "../src/lib/youtube";

const COVER_USER_AGENT = "storiesbehindsongs-album-migration/1.0";
const COVER_TIMEOUT_MS = 10_000;
const MIN_WIDTH = 160;
const MIN_HEIGHT = 120;

type FailureKind = "permanent" | "transient";

async function migrateUrls() {
  const rows = await db
    .select({ id: albums.id, url: albums.url, coverPath: albums.coverPath })
    .from(albums);

  let fromPath = 0;
  let fromCover = 0;
  let alreadyValid = 0;
  const pending: { id: number; url: string }[] = [];

  for (const row of rows) {
    if (parseYouTubeSource(row.url)) {
      alreadyValid += 1;
      continue;
    }

    const fromUrlPath = normalizeLegacyYouTubeUrl(row.url);
    if (fromUrlPath) {
      await db
        .update(albums)
        .set({ url: fromUrlPath, updatedAt: new Date() })
        .where(eq(albums.id, row.id));
      fromPath += 1;
      console.log(`url path  #${row.id}: ${row.url} -> ${fromUrlPath}`);
      continue;
    }

    const fromCoverPath = /i\.ytimg\.com\/vi\/([A-Za-z0-9_-]{11})\//.exec(row.coverPath);
    if (fromCoverPath) {
      const url = `https://www.youtube.com/watch?v=${fromCoverPath[1]}`;
      await db.update(albums).set({ url, updatedAt: new Date() }).where(eq(albums.id, row.id));
      fromCover += 1;
      console.log(`url cover #${row.id}: ${row.url} -> ${url}`);
      continue;
    }

    pending.push({ id: row.id, url: row.url });
  }

  console.log(
    `\nURLs: ${fromPath} desde path, ${fromCover} desde portada, ${alreadyValid} ya válidas, ${pending.length} pendientes.`,
  );
  if (pending.length > 0) {
    console.log("Pendientes de corrección manual:");
    for (const item of pending) console.log(`  #${item.id} ${item.url}`);
  }
}

async function classifyFailure(response: Response): Promise<FailureKind> {
  if (response.status === 404 || response.status === 410) return "permanent";
  if (response.status >= 500) return "transient";
  return "permanent";
}

async function markFailure(
  id: number,
  kind: FailureKind,
  reason: string,
): Promise<FailureKind> {
  if (kind === "permanent") {
    await db.update(albums).set({ coverPath: "" }).where(eq(albums.id, id));
    console.log(`cover fail #${id}: ${reason} (se deja placeholder local)`);
  } else {
    console.log(`cover retry #${id}: ${reason} (se conserva cover_path)`);
  }
  return kind;
}

async function handleCover(row: { id: number; coverPath: string }): Promise<
  "processed" | FailureKind
> {
  let response: Response;
  try {
    response = await fetch(row.coverPath, {
      headers: { "User-Agent": COVER_USER_AGENT },
      signal: AbortSignal.timeout(COVER_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return markFailure(row.id, "transient", `red/timeout: ${reason}`);
  }

  if (!response.ok) {
    const kind = await classifyFailure(response);
    return markFailure(row.id, kind, `HTTP ${response.status}`);
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(await response.arrayBuffer());
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return markFailure(row.id, "transient", `lectura incompleta: ${reason}`);
  }

  if (buffer.byteLength > MAX_INPUT_BYTES) {
    return markFailure(
      row.id,
      "permanent",
      `entrada de ${buffer.byteLength} bytes (> 2 MiB)`,
    );
  }

  if (!sniffImageMime(buffer)) {
    return markFailure(row.id, "permanent", "firma de bytes no es una imagen permitida");
  }

  let width = 0;
  let height = 0;
  let processed: { data: Buffer; mime: "image/webp" };
  try {
    const metadata = await sharp(buffer).metadata();
    width = metadata.width ?? 0;
    height = metadata.height ?? 0;
    if (width <= MIN_WIDTH || height <= MIN_HEIGHT) {
      return markFailure(row.id, "permanent", `dimensiones ${width}x${height}`);
    }
    processed = await processAlbumCover(buffer);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return markFailure(row.id, "permanent", `sharp no pudo procesar: ${reason}`);
  }

  await db
    .update(albums)
    .set({
      coverData: processed.data,
      coverMime: processed.mime,
      coverPath: "",
      updatedAt: new Date(),
    })
    .where(eq(albums.id, row.id));
  console.log(
    `cover ok  #${row.id}: ${width}x${height} -> WebP ${processed.data.byteLength} bytes`,
  );
  return "processed";
}

async function migrateCovers() {
  const rows = await db
    .select({ id: albums.id, coverPath: albums.coverPath })
    .from(albums)
    .where(and(isNull(albums.coverData), ne(albums.coverPath, "")));

  let processed = 0;
  let permanent = 0;
  let transient = 0;

  for (const row of rows) {
    const result = await handleCover(row);
    if (result === "processed") processed += 1;
    else if (result === "permanent") permanent += 1;
    else transient += 1;
  }

  console.log(
    `\nPortadas: ${processed} procesadas, ${permanent} fallos permanentes, ${transient} reintentables.`,
  );
}

async function main() {
  console.log("Pasada 1: URLs legacy -> YouTube");
  await migrateUrls();
  console.log("\nPasada 2: portadas locales");
  await migrateCovers();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
