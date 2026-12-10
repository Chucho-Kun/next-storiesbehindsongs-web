export type StoryMeta = {
  band: string;
  song: string;
  seoTitle: string;
  seoDescription: string;
};

export type StoryMetaSnapshot = {
  seoTitle: string | null;
  seoDescription: string | null;
};

export type StoryMetaPlan = {
  action: "noop" | "update";
  diff: ("seoTitle" | "seoDescription")[];
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

/** Parser puro de `content/seo/meta/<band>/<song>.json`; no toca la base. */
export function parseStoryMeta(value: unknown): ParseResult<StoryMeta> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["metadata must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  const band = typeof record.band === "string" && SLUG.test(record.band) ? record.band : null;
  if (!band) errors.push("band must be a kebab-case slug");

  const song = typeof record.song === "string" && SLUG.test(record.song) ? record.song : null;
  if (!song) errors.push("song must be a kebab-case slug");

  const seoTitle = text(record.seoTitle, TITLE_MAX);
  if (!seoTitle) errors.push(`seoTitle must be 1-${TITLE_MAX} characters`);

  const seoDescription = text(record.seoDescription, DESCRIPTION_MAX);
  if (!seoDescription) errors.push(`seoDescription must be 1-${DESCRIPTION_MAX} characters`);

  if (errors.length > 0 || !band || !song || !seoTitle || !seoDescription) {
    return { ok: false, errors: errors.length > 0 ? errors : ["invalid metadata"] };
  }

  return { ok: true, value: { band, song, seoTitle, seoDescription } };
}

export function storyMetaKey(meta: Pick<StoryMeta, "band" | "song">): string {
  return `${meta.band}/${meta.song}`;
}

/** Compara solo los dos campos que el script escribe; `contentUpdatedAt` no cuenta. */
export function planStoryMetaUpdate(
  current: StoryMetaSnapshot,
  next: StoryMeta,
): StoryMetaPlan {
  const diff: StoryMetaPlan["diff"] = [];
  if (current.seoTitle !== next.seoTitle) diff.push("seoTitle");
  if (current.seoDescription !== next.seoDescription) diff.push("seoDescription");

  return diff.length === 0 ? { action: "noop", diff } : { action: "update", diff };
}
