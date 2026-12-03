import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "dotenv";
import { eq, inArray, isNotNull } from "drizzle-orm";
import sharp from "sharp";
import {
  MAX_INPUT_BYTES,
  processAlbumCover,
  sniffImageMime,
} from "../src/lib/album-cover";
import {
  normalizeAlbumText,
  pickBestAlbumMatch,
  type AlbumCandidate,
  type AlbumTarget,
} from "../src/lib/album-match";

const API = "https://api.deezer.com";
const USER_AGENT = "storiesbehindsongs-album-covers/1.0";
const HTTP_TIMEOUT_MS = 15_000;
const DOWNLOAD_ATTEMPTS = 3;
const MIN_IMAGE_DIMENSION = 300;
const MAX_ARTIST_PAGES = 5;
const OVERRIDES_PATH = join(process.cwd(), "scripts", "album-overrides.json");
const BACKUPS_DIR = join(process.cwd(), "scripts", ".backups");

type Mode = "missing" | "replace-below" | "force";

type Options = {
  dryRun: boolean;
  mode: Mode;
  replaceBelow: number | null;
  only: string | null;
  restore: string | null;
  help: boolean;
};

type AlbumRow = {
  id: number;
  albumSlug: string;
  albumName: string;
  releaseDate: string;
  coverMime: string | null;
  bandSlug: string;
  bandName: string;
};

type DeezerArtist = { id: number; name: string };

type DeezerAlbumRaw = {
  id: number;
  title: string;
  release_date?: string;
  record_type?: string;
  cover_xl?: string;
  cover_big?: string;
  artist?: { id: number; name: string };
};

type DeezerList<T> = {
  data?: T[];
  total?: number;
  next?: string;
  error?: { type?: string; message?: string };
};

type SavedCover = { data: Buffer; mime: "image/webp"; width: number; height: number };

type PlanEntry = {
  row: AlbumRow;
  candidate: AlbumCandidate;
  score: number;
};

type RestoreEntry = {
  id: number;
  band: string;
  album: string;
  file: string;
  mime?: string;
};

type BackupManifest = {
  createdAt: string;
  albums: {
    id: number;
    band: string;
    album: string;
    file: string;
    mime: string;
    updatedAt: string;
  }[];
};

const USAGE = `Uso: npx tsx scripts/fetch-album-covers.ts [opciones]

Rellena las portadas de álbum desde la API pública de Deezer y las guarda
como WebP en albums.cover_data. No requiere credenciales.

Opciones:
  --dry-run              Muestra el plan sin descargar, hacer backup ni escribir.
  --replace-below=<px>   Procesa las faltantes y las portadas con ancho menor.
                         La pasada documentada usa --replace-below=640.
  --force                Procesa todas las portadas, incluidas las de alta resolución.
  --only=<banda>/<album> Limita a una fila (por ejemplo queen/hot-space).
  --restore=<dir>        Restaura un backup creado por este script.
  --help                 Muestra esta ayuda.`;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fail(message: string): never {
  throw new Error(message);
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    dryRun: false,
    mode: "missing",
    replaceBelow: null,
    only: null,
    restore: null,
    help: false,
  };

  for (const arg of argv) {
    if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--force") {
      options.mode = "force";
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg.startsWith("--replace-below=")) {
      const value = Number.parseInt(arg.slice("--replace-below=".length), 10);
      if (!Number.isFinite(value) || value <= 0) {
        fail(`--replace-below necesita un ancho positivo: ${arg}`);
      }
      options.mode = "replace-below";
      options.replaceBelow = value;
    } else if (arg.startsWith("--only=")) {
      const value = arg.slice("--only=".length);
      if (!/^[^/]+\/[^/]+$/.test(value)) {
        fail(`--only espera <banda>/<album>: ${arg}`);
      }
      options.only = value;
    } else if (arg.startsWith("--restore=")) {
      const value = arg.slice("--restore=".length);
      if (value.length === 0) fail("--restore necesita un directorio");
      options.restore = value;
    } else {
      fail(`Argumento desconocido: ${arg}. Usa --help para ver las opciones.`);
    }
  }

  if (options.restore && (options.dryRun || options.mode !== "missing")) {
    fail("--restore no se combina con --dry-run, --force ni --replace-below");
  }

  return options;
}

function loadEnv(): void {
  // El orden importa: `.env.local` pisa a `.env` y src/db/index.ts solo lee
  // `.env.local` sin override. Cargamos ambos antes del import dinámico.
  config({ path: ".env", quiet: true });
  config({ path: ".env.local", override: true, quiet: true });
}

function retryAfterMs(response: Response): number {
  const header = response.headers.get("retry-after");
  if (!header) return 1_000;
  const seconds = Number.parseInt(header, 10);
  if (Number.isFinite(seconds)) return Math.min(seconds, 60) * 1_000;
  const date = Date.parse(header);
  if (Number.isFinite(date)) return Math.max(0, Math.min(date - Date.now(), 60_000));
  return 1_000;
}

async function deezerGet<T extends { error?: { message?: string } }>(url: string): Promise<T> {
  for (let attempt = 0; attempt < 4; attempt++) {
    let response: Response | null = null;
    try {
      response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
      });
    } catch {
      if (attempt < 3) await sleep(500 * (attempt + 1));
      continue;
    }

    if (response.status === 429 || response.status === 503) {
      await sleep(retryAfterMs(response));
      continue;
    }
    if (!response.ok) {
      fail(`Deezer respondió HTTP ${response.status} en ${url}`);
    }

    const json = (await response.json()) as T;
    if (json.error) {
      fail(`Deezer: ${json.error.message ?? "error desconocido"} (${url})`);
    }
    return json;
  }

  fail(`Deezer no respondió tras varios intentos en ${url}`);
}

function mapAlbumType(recordType: string | undefined): AlbumCandidate["albumType"] {
  if (recordType === "compile" || recordType === "compilation") return "compilation";
  // Un EP con el título del álbum tampoco es el arte del álbum.
  if (recordType === "single" || recordType === "ep") return "single";
  return "album";
}

function mapDeezerAlbum(raw: DeezerAlbumRaw, fallbackArtist?: string): AlbumCandidate {
  const cover = raw.cover_xl ?? raw.cover_big ?? "";
  const artist = raw.artist?.name ?? fallbackArtist ?? "";
  return {
    id: String(raw.id),
    name: raw.title,
    albumType: mapAlbumType(raw.record_type),
    releaseDate: raw.release_date ?? "",
    artists: artist ? [{ name: artist }] : [],
    images: cover ? [{ url: cover, width: 1000, height: 1000 }] : [],
  };
}

type BandCache = { albums: AlbumCandidate[] };

const bandCache = new Map<string, BandCache>();

/** Deezer solo devuelve `release_date` y `cover_xl` en el listado por artista;
 * la búsqueda de artistas es la forma barata de traer todos sus álbumes. */
async function getBandAlbums(bandName: string): Promise<AlbumCandidate[]> {
  const cached = bandCache.get(bandName);
  if (cached) return cached.albums;

  const search = await deezerGet<DeezerList<DeezerArtist>>(
    `${API}/search/artist?q=${encodeURIComponent(bandName)}&limit=5`,
  );
  const target = normalizeAlbumText(bandName);
  const artist = (search.data ?? []).find(
    (candidate) => normalizeAlbumText(candidate.name) === target,
  );

  if (!artist) {
    bandCache.set(bandName, { albums: [] });
    return [];
  }

  const albums: AlbumCandidate[] = [];
  let pageUrl: string | undefined = `${API}/artist/${artist.id}/albums?limit=100`;

  for (let page = 0; page < MAX_ARTIST_PAGES && pageUrl; page++) {
    const list: DeezerList<DeezerAlbumRaw> = await deezerGet<DeezerList<DeezerAlbumRaw>>(pageUrl);
    albums.push(...(list.data ?? []).map((raw) => mapDeezerAlbum(raw, bandName)));
    pageUrl = list.next;
  }

  bandCache.set(bandName, { albums });
  return albums;
}

/** Respaldo cuando el artista no aparece o su listado es incompleto. Los
 * resultados de búsqueda no traen `release_date`; el título y el artista
 * sostienen el match. */
async function searchAlbums(title: string, bandName: string): Promise<AlbumCandidate[]> {
  const query = encodeURIComponent(`${title} ${bandName}`);
  const list = await deezerGet<DeezerList<DeezerAlbumRaw>>(
    `${API}/search/album?q=${query}&limit=10`,
  );
  return (list.data ?? []).map((raw) => mapDeezerAlbum(raw));
}

function matchesTitle(candidate: AlbumCandidate, title: string): boolean {
  const normalized = normalizeAlbumText(title);
  const candidateTitle = normalizeAlbumText(candidate.name);
  return (
    candidateTitle === normalized ||
    candidateTitle.startsWith(normalized) ||
    candidateTitle.includes(normalized)
  );
}

async function findCandidates(row: AlbumRow): Promise<AlbumCandidate[]> {
  const albums = await getBandAlbums(row.bandName);
  const local = albums.filter((candidate) => matchesTitle(candidate, row.albumName));
  if (local.length > 0) return local;
  return searchAlbums(row.albumName, row.bandName);
}

function parseDeezerId(value: string): string | null {
  const fromUrl = /\/album\/(\d+)/.exec(value);
  if (fromUrl) return fromUrl[1];
  if (/^\d+$/.test(value)) return value;
  return null;
}

async function loadOverrides(): Promise<Record<string, string>> {
  try {
    const raw = await readFile(OVERRIDES_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      fail(`${OVERRIDES_PATH} debe ser un objeto { "banda/album": "url" }`);
    }
    return parsed as Record<string, string>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

async function getAlbumById(id: string): Promise<AlbumCandidate> {
  const raw = await deezerGet<DeezerAlbumRaw & { error?: { message?: string } }>(
    `${API}/album/${id}`,
  );
  return mapDeezerAlbum(raw);
}

function timestamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "-",
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
}

async function downloadImage(url: string): Promise<Buffer> {
  let lastError: Error = new Error("descarga fallida");

  for (let attempt = 1; attempt <= DOWNLOAD_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
      });

      if (response.status === 429) {
        await sleep(retryAfterMs(response));
        continue;
      }
      if (!response.ok) {
        fail(`HTTP ${response.status} al descargar la portada`);
      }

      const declared = Number(response.headers.get("content-length") ?? "0");
      if (declared > MAX_INPUT_BYTES) {
        fail(`Content-Length ${declared} supera 2 MiB`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength > MAX_INPUT_BYTES) {
        fail(`la imagen pesa ${buffer.byteLength} bytes (> 2 MiB)`);
      }
      return buffer;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < DOWNLOAD_ATTEMPTS) await sleep(300 * attempt);
    }
  }

  throw lastError;
}

async function prepareCover(buffer: Buffer): Promise<SavedCover> {
  if (!sniffImageMime(buffer)) {
    fail("la firma de bytes no es una imagen permitida");
  }

  const metadata = await sharp(buffer).metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
    fail(`dimensiones ${width}x${height} (< ${MIN_IMAGE_DIMENSION}x${MIN_IMAGE_DIMENSION})`);
  }

  const processed = await processAlbumCover(buffer);
  return { ...processed, width, height };
}

function formatRow(row: AlbumRow): string {
  return `${row.bandSlug}/${row.albumSlug}`;
}

async function loadRows(): Promise<AlbumRow[]> {
  const { db } = await import("../src/db");
  const { albums, bands } = await import("../src/db/schema");

  return db
    .select({
      id: albums.id,
      albumSlug: albums.slug,
      albumName: albums.name,
      releaseDate: albums.releaseDate,
      coverMime: albums.coverMime,
      bandSlug: bands.slug,
      bandName: bands.name,
    })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id))
    .orderBy(albums.id);
}

/** Lee `cover_data` solo en `--replace-below`, para medir el ancho real. */
async function loadCoverWidths(): Promise<Map<number, number>> {
  const { db } = await import("../src/db");
  const { albums } = await import("../src/db/schema");

  const rows = await db
    .select({ id: albums.id, coverData: albums.coverData })
    .from(albums)
    .where(isNotNull(albums.coverMime));

  const widths = new Map<number, number>();
  for (const row of rows) {
    if (!row.coverData) continue;
    try {
      const metadata = await sharp(row.coverData).metadata();
      widths.set(row.id, metadata.width ?? 0);
    } catch {
      // Un bytea corrupto se trata como "sin ancho": entra en el reemplazo y
      // el backup conserva el original antes de sobrescribirlo.
      widths.set(row.id, 0);
    }
  }
  return widths;
}

async function writeBackup(entries: PlanEntry[]): Promise<string> {
  const { db } = await import("../src/db");
  const { albums } = await import("../src/db/schema");

  const ids = entries.map((entry) => entry.row.id);
  const rows = await db
    .select({
      id: albums.id,
      coverData: albums.coverData,
      coverMime: albums.coverMime,
      updatedAt: albums.updatedAt,
    })
    .from(albums)
    .where(inArray(albums.id, ids));

  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const entry of entries) {
    const row = byId.get(entry.row.id);
    if (!row?.coverData || !row.coverMime) {
      fail(
        `backup incompleto: ${formatRow(entry.row)} tiene cover_mime pero no cover_data`,
      );
    }
  }

  const dir = join(BACKUPS_DIR, `album-covers-${timestamp()}`);
  const manifest: BackupManifest = { createdAt: new Date().toISOString(), albums: [] };

  await mkdir(dir, { recursive: true });

  for (const entry of entries) {
    const row = byId.get(entry.row.id)!;
    const file = `${entry.row.bandSlug}__${entry.row.albumSlug}.webp`;
    await writeFile(join(dir, file), row.coverData!);
    manifest.albums.push({
      id: entry.row.id,
      band: entry.row.bandSlug,
      album: entry.row.albumSlug,
      file,
      mime: row.coverMime!,
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  await writeFile(join(dir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return dir;
}

async function planFor(
  row: AlbumRow,
  overrides: Record<string, string>,
): Promise<
  | { kind: "match"; entry: PlanEntry }
  | { kind: "miss" }
  | { kind: "ambiguous"; candidateCount: number }
> {
  const target: AlbumTarget = {
    name: row.albumName,
    bandName: row.bandName,
    year: Number.parseInt(row.releaseDate.slice(0, 4), 10),
  };

  const override = overrides[formatRow(row)];
  if (override) {
    const id = parseDeezerId(override);
    if (!id) fail(`override inválido para ${formatRow(row)}: ${override}`);
    const candidate = await getAlbumById(id);
    return { kind: "match", entry: { row, candidate, score: 100 } };
  }

  const candidates = await findCandidates(row);
  if (candidates.length === 0) return { kind: "miss" };

  const match = pickBestAlbumMatch(target, candidates);
  if (!match) return { kind: "ambiguous", candidateCount: candidates.length };

  const candidate = match.candidate;
  if (!candidate.images[0]?.url) {
    fail(`Deezer no devolvió imágenes para ${candidate.name}`);
  }

  return { kind: "match", entry: { row, candidate, score: match.score } };
}

function describeMatch(entry: PlanEntry): string {
  const { row, candidate, score } = entry;
  const year = candidate.releaseDate.slice(0, 4) || "s/f";
  return [
    `#${row.id}`,
    formatRow(row),
    `| ${candidate.name} (${candidate.artists.map((artist) => artist.name).join(", ")}, ${year})`,
    `${candidate.albumType} score ${score}`,
    `https://www.deezer.com/album/${candidate.id}`,
  ].join(" ");
}

async function runRestore(dir: string, only: string | null): Promise<number> {
  const { db } = await import("../src/db");
  const { albums } = await import("../src/db/schema");

  const manifest = JSON.parse(
    await readFile(join(dir, "manifest.json"), "utf8"),
  ) as BackupManifest;

  if (!Array.isArray(manifest.albums)) fail(`${dir}/manifest.json no tiene "albums"`);

  const entries: RestoreEntry[] = manifest.albums.filter((entry) =>
    only ? `${entry.band}/${entry.album}` === only : true,
  );

  let restored = 0;
  let errors = 0;

  for (const entry of entries) {
    const label = `${entry.band}/${entry.album}`;
    try {
      const buffer = await readFile(join(dir, entry.file));
      const mime = sniffImageMime(buffer);
      if (!mime) fail(`${entry.file} no tiene una firma de imagen válida`);

      await db
        .update(albums)
        .set({
          coverData: buffer,
          coverMime: mime,
          coverPath: "",
          updatedAt: new Date(),
        })
        .where(eq(albums.id, entry.id));

      restored += 1;
      console.log(`RESTORE #${entry.id} ${label} ${entry.file} (${mime})`);
    } catch (error) {
      errors += 1;
      console.error(
        `ERROR   #${entry.id} ${label} ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  console.log(`\nResumen: ${restored} RESTORE, ${errors} ERROR`);
  return 0;
}

async function run(options: Options): Promise<number> {
  if (options.help) {
    console.log(USAGE);
    return 0;
  }

  loadEnv();

  if (options.restore) return runRestore(options.restore, options.only);

  const overrides = await loadOverrides();
  const rows = await loadRows();
  const widths =
    options.mode === "replace-below" ? await loadCoverWidths() : new Map<number, number>();

  if (options.only && !rows.some((row) => formatRow(row) === options.only)) {
    console.error(`ERROR no existe el álbum --only=${options.only}`);
    return 1;
  }

  const counts = { SAVE: 0, REPLACE: 0, SKIP: 0, MISS: 0, AMBIGUOUS: 0, ERROR: 0 };
  const plan: PlanEntry[] = [];

  for (const row of rows) {
    if (options.only && formatRow(row) !== options.only) continue;

    const width = widths.get(row.id) ?? 0;
    const selected =
      options.mode === "force"
        ? true
        : row.coverMime === null
          ? true
          : options.mode === "replace-below"
            ? width < (options.replaceBelow ?? 640)
            : false;

    if (!selected) {
      counts.SKIP += 1;
      if (options.mode === "replace-below" && row.coverMime) {
        console.log(`SKIP (>=${options.replaceBelow}) ${formatRow(row)} ${width}px`);
      } else {
        console.log(`SKIP ${formatRow(row)} ya tiene portada`);
      }
      continue;
    }

    try {
      const result = await planFor(row, overrides);
      if (result.kind === "miss") {
        counts.MISS += 1;
        console.log(`MISS ${formatRow(row)} sin resultados en Deezer`);
      } else if (result.kind === "ambiguous") {
        counts.AMBIGUOUS += 1;
        console.log(
          `AMBIGUOUS ${formatRow(row)} ${result.candidateCount} candidatos sin ganador claro`,
        );
      } else {
        plan.push(result.entry);
      }
    } catch (error) {
      counts.ERROR += 1;
      console.error(
        `ERROR ${formatRow(row)} ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  const summary = () =>
    `Resumen: ${counts.SAVE} SAVE, ${counts.REPLACE} REPLACE, ${counts.SKIP} SKIP, ` +
    `${counts.MISS} MISS, ${counts.AMBIGUOUS} AMBIGUOUS, ${counts.ERROR} ERROR`;

  if (options.dryRun) {
    for (const entry of plan) {
      const status = entry.row.coverMime === null ? "SAVE" : "REPLACE";
      counts[status] += 1;
      console.log(`${status} ${describeMatch(entry)}`);
    }
    console.log(`\n${summary()} (dry-run: sin descargar ni escribir)`);
    return 0;
  }

  const replacements = plan.filter((entry) => entry.row.coverMime !== null);
  let backupDir: string | null = null;
  if (replacements.length > 0) {
    backupDir = await writeBackup(replacements);
    console.log(`\nBackup: ${backupDir} (${replacements.length} portadas)`);
  }

  const { db } = await import("../src/db");
  const { albums } = await import("../src/db/schema");

  for (const entry of plan) {
    const status = entry.row.coverMime === null ? "SAVE" : "REPLACE";
    const url = entry.candidate.images[0]?.url;
    try {
      if (!url) fail(`Deezer no devolvió imágenes para ${entry.candidate.name}`);
      const buffer = await downloadImage(url);
      const cover = await prepareCover(buffer);

      await db
        .update(albums)
        .set({
          coverData: cover.data,
          coverMime: cover.mime,
          coverPath: "",
          updatedAt: new Date(),
        })
        .where(eq(albums.id, entry.row.id));

      counts[status] += 1;
      console.log(
        `${status} ${describeMatch(entry)} -> ${cover.width}x${cover.height} WebP ${cover.data.byteLength} bytes`,
      );
    } catch (error) {
      counts.ERROR += 1;
      console.error(
        `ERROR ${formatRow(entry.row)} ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  console.log(`\n${summary()}`);
  if (backupDir) console.log(`Restaurar con: --restore=${backupDir}`);
  return 0;
}

function main(): void {
  let options: Options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  run(options)
    .then((code) => process.exit(code))
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    });
}

main();
