export type AlbumCandidate = {
  id: string;
  name: string;
  albumType: "album" | "single" | "compilation";
  releaseDate: string; // "1991" o "1991-09-24"
  artists: { name: string }[];
  images: { url: string; width: number; height: number }[];
};

export type AlbumTarget = { name: string; bandName: string; year: number };
export type AlbumMatch = { candidate: AlbumCandidate; score: number };

/** Puntos que ya tiene un candidato solo por existir. Sin él, un álbum
 * perfecto (título exacto, año exacto, tipo álbum) sumaría 65 y nunca
 * alcanzaría el umbral de 70. Las tablas de la spec fijan el total en 105. */
const BASE_SCORE = 40;
const MIN_SCORE = 70;
const MIN_MARGIN = 10;
const EDITION_PENALTY = 3;

const SUSPICIOUS_WORDS = new Set([
  "karaoke",
  "tribute",
  "instrumental",
  "cover",
  "live",
  "remix",
]);

const EDITION_WORDS = new Set([
  "deluxe",
  "remaster",
  "remastered",
  "anniversary",
  "edition",
  "mix",
]);

export function normalizeAlbumText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Palabras del título sin tildes ni puntuación. Se comparan por palabra
 * completa para no confundir "Cover Me" con "Discover". */
function titleWords(value: string): string[] {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function releaseYear(candidate: AlbumCandidate): number {
  const year = Number.parseInt(candidate.releaseDate.slice(0, 4), 10);
  return Number.isFinite(year) ? year : Number.NaN;
}

function typeScore(albumType: AlbumCandidate["albumType"]): number {
  if (albumType === "album") return 5;
  if (albumType === "compilation") return -5;
  return -40;
}

function typeRank(albumType: AlbumCandidate["albumType"]): number {
  if (albumType === "album") return 0;
  if (albumType === "compilation") return 1;
  return 2;
}

function editionWordCount(name: string): number {
  return titleWords(name).filter((word) => EDITION_WORDS.has(word)).length;
}

const VARIANT_FILLER_WORDS = new Set([
  "super",
  "special",
  "expanded",
  "bonus",
  "collector",
  "collectors",
  "limited",
]);

/** ¿`name` es una variante de edición de `baseName`? Sirve para no declarar
 * ambiguo un estándar contra su deluxe/remaster cuando el margen es corto:
 * son el mismo álbum, no dos álbumes distintos. */
function isEditionVariant(name: string, baseName: string): boolean {
  const words = titleWords(name);
  const baseWords = titleWords(baseName);
  if (words.length <= baseWords.length) return false;
  if (baseWords.some((word, index) => words[index] !== word)) return false;

  return words.slice(baseWords.length).every(
    (word) =>
      EDITION_WORDS.has(word) ||
      VARIANT_FILLER_WORDS.has(word) ||
      /^\d+$/.test(word) ||
      /^\d+(st|nd|rd|th)$/.test(word),
  );
}

function titleScore(normalizedTitle: string, normalizedTarget: string): number {
  if (normalizedTitle === normalizedTarget) return 50;
  if (normalizedTitle.startsWith(normalizedTarget)) return 35;
  if (normalizedTitle.includes(normalizedTarget)) return 20;
  return 0;
}

function yearScore(candidateYear: number, targetYear: number): number {
  if (!Number.isFinite(candidateYear)) return 0;
  const diff = Math.abs(candidateYear - targetYear);
  if (diff === 0) return 10;
  if (diff === 1) return 5;
  if (diff === 2) return 2;
  return 0;
}

export function scoreAlbumCandidate(
  target: AlbumTarget,
  candidate: AlbumCandidate,
): number {
  const normalizedBand = normalizeAlbumText(target.bandName);
  const artistMatches = candidate.artists.some(
    (artist) => normalizeAlbumText(artist.name) === normalizedBand,
  );
  if (!artistMatches) return 0;

  const normalizedTitle = normalizeAlbumText(candidate.name);
  const normalizedTarget = normalizeAlbumText(target.name);
  const words = new Set(titleWords(candidate.name));

  // Un karaoke/tributo/directo con el título correcto no es el álbum: es
  // preferible un MISS a una portada equivocada.
  if ([...SUSPICIOUS_WORDS].some((word) => words.has(word))) return 0;

  const title = titleScore(normalizedTitle, normalizedTarget);
  if (title === 0) return 0;

  let score =
    BASE_SCORE +
    title +
    yearScore(releaseYear(candidate), target.year) +
    typeScore(candidate.albumType);

  if ([...EDITION_WORDS].some((word) => words.has(word))) {
    score -= EDITION_PENALTY;
  }

  return Math.max(0, score);
}

/** Compara dos candidatos con el mismo score: año más cercano, fecha más
 * antigua, tipo, menos marcas de edición y título más corto. Devuelve < 0 si
 * `a` gana, > 0 si gana `b` y 0 si siguen empatados.
 *
 * Deezer suele no conservar la edición original (solo remaster/deluxe), así
 * que el año no basta para desempatar: el título más limpio aproxima la
 * edición estándar. */
function compareTied(
  target: AlbumTarget,
  a: AlbumCandidate,
  b: AlbumCandidate,
): number {
  const distanceA = Math.abs(releaseYear(a) - target.year);
  const distanceB = Math.abs(releaseYear(b) - target.year);
  if (Number.isFinite(distanceA) && Number.isFinite(distanceB) && distanceA !== distanceB) {
    return distanceA - distanceB;
  }

  if (a.releaseDate !== b.releaseDate) {
    return a.releaseDate < b.releaseDate ? -1 : 1;
  }

  const typeDiff = typeRank(a.albumType) - typeRank(b.albumType);
  if (typeDiff !== 0) return typeDiff;

  const editionDiff = editionWordCount(a.name) - editionWordCount(b.name);
  if (editionDiff !== 0) return editionDiff;

  return normalizeAlbumText(a.name).length - normalizeAlbumText(b.name).length;
}

export function pickBestAlbumMatch(
  target: AlbumTarget,
  candidates: AlbumCandidate[],
): AlbumMatch | null {
  const scored = candidates
    .map((candidate) => ({ candidate, score: scoreAlbumCandidate(target, candidate) }))
    .filter((entry) => entry.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return null;

  const best = scored[0];
  if (scored.length === 1) return best;

  const second = scored[1];

  if (best.score !== second.score) {
    // Dos ediciones del mismo título no son dos álbumes distintos: el margen
    // protege contra álbumes homónimos, no contra el estándar y su remaster.
    if (best.score - second.score < MIN_MARGIN) {
      if (
        isEditionVariant(second.candidate.name, best.candidate.name) ||
        isEditionVariant(best.candidate.name, second.candidate.name)
      ) {
        return best;
      }
      return null;
    }
    return best;
  }

  const tied = scored.filter((entry) => entry.score === best.score).map((entry) => entry.candidate);
  const winner = tied.reduce((current, next) =>
    compareTied(target, next, current) < 0 ? next : current,
  );

  // Si el ganador no se distingue del resto por año, fecha ni tipo, no hay
  // una edición canónica que elegir.
  const stillTied = tied.some(
    (candidate) =>
      candidate.id !== winner.id && compareTied(target, candidate, winner) === 0,
  );
  if (stillTied) return null;

  return { candidate: winner, score: best.score };
}
