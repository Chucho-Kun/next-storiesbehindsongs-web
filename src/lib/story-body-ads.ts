/**
 * Divide `bodyHtml` en tramos para montar bloques in-article dentro del cuerpo
 * (SPEC 29). Reglas:
 *
 * - Con ≥ `longThreshold` párrafos: un bloque tras el 2.º y otro tras el 6.º.
 * - Con 3–8 párrafos: solo tras el 2.º.
 * - Con menos de 3: ningún bloque.
 * - Nunca se inserta un bloque tras el último párrafo ni dentro de otro tag.
 *
 * El sanitizador no permite `div`, `blockquote`, `ul` ni tablas en `bodyHtml`,
 * así que los `</p>` de nivel superior son los únicos límites válidos. La
 * función reensambla los tramos originales: no reescribe el HTML, así que el
 * ancla, las imágenes y los enlaces conservan sus atributos.
 */

export type BodyChunk = { kind: "html"; html: string } | { kind: "ad"; key: string };

export type SplitBodyOptions = {
  /** Párrafo tras el que va el primer bloque. */
  afterShort?: number;
  /** Párrafo tras el que va el segundo bloque (solo cuerpos largos). */
  afterLong?: number;
  /** Mínimo de párrafos para montar dos bloques. */
  longThreshold?: number;
  /** Separación mínima, en párrafos, entre dos bloques. */
  minGap?: number;
};

const DEFAULTS = {
  afterShort: 2,
  afterLong: 6,
  longThreshold: 9,
  minGap: 4,
} as const;

/** Tags sin cierre que no deben apilarse. */
const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);

const TAG_PATTERN = /<[^>]+>/g;

/** Posiciones (fin exclusivo) de cada `</p>` de nivel superior. */
function topLevelParagraphEnds(html: string): number[] {
  const ends: number[] = [];
  const stack: string[] = [];

  TAG_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TAG_PATTERN.exec(html)) !== null) {
    const tag = match[0];

    if (tag.startsWith("</")) {
      const name = tag.slice(2, -1).trim().toLowerCase().split(/\s+/)[0];
      const openIndex = stack.lastIndexOf(name);
      // Un cierre sin apertura previa (HTML roto) se ignora.
      if (openIndex === -1) continue;
      stack.length = openIndex;
      // Solo cuenta si el párrafo era el único tag abierto (nivel superior).
      if (name === "p" && openIndex === 0) {
        ends.push(match.index + tag.length);
      }
      continue;
    }

    if (tag.endsWith("/>")) continue;
    const name = (tag.slice(1).match(/^[a-zA-Z0-9]+/) ?? [""])[0].toLowerCase();
    if (!name || VOID_TAGS.has(name)) continue;
    stack.push(name);
  }

  return ends;
}

function chunkHtml(html: string, paragraphEnds: number[]): BodyChunk[] {
  const chunks: BodyChunk[] = [];
  let cursor = 0;
  let adIndex = 0;

  for (const end of paragraphEnds) {
    const slice = html.slice(cursor, end);
    if (slice) chunks.push({ kind: "html", html: slice });
    chunks.push({ kind: "ad", key: `ad-${adIndex++}` });
    cursor = end;
  }

  const rest = html.slice(cursor);
  if (rest) chunks.push({ kind: "html", html: rest });

  return chunks;
}

export function splitBodyForAds(html: string, options: SplitBodyOptions = {}): BodyChunk[] {
  const { afterShort, afterLong, longThreshold, minGap } = { ...DEFAULTS, ...options };

  const ends = topLevelParagraphEnds(html);
  const paragraphCount = ends.length;

  if (paragraphCount < 3) {
    return [{ kind: "html", html }];
  }

  // Un bloque tras el último párrafo no tiene texto que lo separe del cierre.
  const positions: number[] = [];
  if (afterShort >= 1 && afterShort < paragraphCount) {
    positions.push(afterShort);
  }
  if (
    paragraphCount >= longThreshold &&
    afterLong > afterShort &&
    afterLong - afterShort >= minGap &&
    afterLong < paragraphCount
  ) {
    positions.push(afterLong);
  }

  if (positions.length === 0) {
    return [{ kind: "html", html }];
  }

  return chunkHtml(
    html,
    positions.map((position) => ends[position - 1]),
  );
}
