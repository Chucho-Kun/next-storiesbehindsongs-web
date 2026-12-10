import { createHash } from "node:crypto";
import { parseStoryFactSheet, type StoryFactSheet } from "./story-facts";

export type StoryContentFaqs = {
  author: string;
  meaning: string;
  facts: string;
  lyrics: string;
};

export type StoryContent = {
  band: string;
  song: string;
  seoTitle: string;
  seoDescription: string;
  bodyHtml: string;
  faqs: StoryContentFaqs;
  factSheet?: StoryFactSheet;
  titleException?: boolean;
  wordCountException?: boolean;
};

export type StorySnapshot = {
  seoTitle: string | null;
  seoDescription: string | null;
  bodyHtml: string;
  faqs: StoryContentFaqs | null;
  factSheet: StoryFactSheet | null;
};

export type StoryBackupEntry = StorySnapshot & {
  band: string;
  song: string;
};

export type ContentPayload = {
  seoTitle: string;
  seoDescription: string;
  bodyHtml: string;
  faqs: StoryContentFaqs | null;
  factSheet: StoryFactSheet | null;
};

export type StoryUpdatePlan = {
  action: "noop" | "update" | "conflict";
  diff: string[];
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELDS = ["seoTitle", "seoDescription", "bodyHtml", "faqs", "factSheet"] as const;

export function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

/** Slug kebab-case válido o `null`; compartido por los pipelines de contenido. */
export function kebabSlug(value: unknown): string | null {
  return typeof value === "string" && SLUG.test(value) ? value : null;
}

function parseFaqs(value: unknown): StoryContentFaqs | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;

  const author = text(record.author, 5_000);
  const meaning = text(record.meaning, 5_000);
  const facts = text(record.facts, 5_000);
  const lyrics = text(record.lyrics, 5_000);

  if (!author || !meaning || !facts || !lyrics) return null;
  return { author, meaning, facts, lyrics };
}

export function parseStoryContent(value: unknown): ParseResult<StoryContent> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["content must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  const band = kebabSlug(record.band);
  if (!band) errors.push("band must be a kebab-case slug");

  const song = kebabSlug(record.song);
  if (!song) errors.push("song must be a kebab-case slug");

  const seoTitle = text(record.seoTitle, 255);
  if (!seoTitle) errors.push("seoTitle must be 1-255 characters");

  const seoDescription = text(record.seoDescription, 500);
  if (!seoDescription) errors.push("seoDescription must be 1-500 characters");

  const bodyHtml = text(record.bodyHtml, 200_000);
  if (!bodyHtml) errors.push("bodyHtml must be 1-200000 characters");

  const faqs = parseFaqs(record.faqs);
  if (!faqs) errors.push("faqs must have author, meaning, facts and lyrics");

  let factSheet: StoryFactSheet | undefined;
  if (record.factSheet !== undefined && record.factSheet !== null) {
    const parsed = parseStoryFactSheet(record.factSheet);
    if (parsed.ok) factSheet = parsed.value;
    else errors.push(...parsed.errors);
  }

  if (
    record.titleException !== undefined &&
    typeof record.titleException !== "boolean"
  ) {
    errors.push("titleException must be a boolean");
  }
  if (
    record.wordCountException !== undefined &&
    typeof record.wordCountException !== "boolean"
  ) {
    errors.push("wordCountException must be a boolean");
  }

  if (errors.length > 0 || !band || !song || !seoTitle || !seoDescription || !bodyHtml || !faqs) {
    return { ok: false, errors: errors.length > 0 ? errors : ["invalid content"] };
  }

  const result: StoryContent = {
    band,
    song,
    seoTitle,
    seoDescription,
    bodyHtml,
    faqs,
  };
  if (factSheet) result.factSheet = factSheet;
  if (record.titleException === true) result.titleException = true;
  if (record.wordCountException === true) result.wordCountException = true;

  return { ok: true, value: result };
}

export function parseStoryBackup(value: unknown): ParseResult<{ stories: StoryBackupEntry[] }> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["backup must be an object"] };
  }

  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.stories)) {
    return { ok: false, errors: ["backup.stories must be an array"] };
  }

  const entries: StoryBackupEntry[] = [];
  const errors: string[] = [];

  record.stories.forEach((item, index) => {
    const prefix = `backup.stories[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${prefix} must be an object`);
      return;
    }

    const entry = item as Record<string, unknown>;
    const band = kebabSlug(entry.band);
    const song = kebabSlug(entry.song);
    if (!band) errors.push(`${prefix}.band must be a kebab-case slug`);
    if (!song) errors.push(`${prefix}.song must be a kebab-case slug`);

    const seoTitle = entry.seoTitle === null || entry.seoTitle === undefined
      ? null
      : text(entry.seoTitle, 255);
    if (entry.seoTitle !== null && entry.seoTitle !== undefined && !seoTitle) {
      errors.push(`${prefix}.seoTitle must be null or 1-255 characters`);
    }

    const seoDescription = entry.seoDescription === null || entry.seoDescription === undefined
      ? null
      : text(entry.seoDescription, 500);
    if (entry.seoDescription !== null && entry.seoDescription !== undefined && !seoDescription) {
      errors.push(`${prefix}.seoDescription must be null or 1-500 characters`);
    }

    const bodyHtml = text(entry.bodyHtml, 200_000);
    if (!bodyHtml) errors.push(`${prefix}.bodyHtml must be 1-200000 characters`);

    let faqs: StoryContentFaqs | null = null;
    if (entry.faqs !== null && entry.faqs !== undefined) {
      faqs = parseFaqs(entry.faqs);
      if (!faqs) errors.push(`${prefix}.faqs must have author, meaning, facts and lyrics`);
    }

    let factSheet: StoryFactSheet | null = null;
    if (entry.factSheet !== null && entry.factSheet !== undefined) {
      const parsed = parseStoryFactSheet(entry.factSheet);
      if (parsed.ok) factSheet = parsed.value;
      else errors.push(...parsed.errors.map((error) => `${prefix}.factSheet: ${error}`));
    }

    if (band && song && bodyHtml) {
      entries.push({ band, song, seoTitle, seoDescription, bodyHtml, faqs, factSheet });
    }
  });

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { stories: entries } };
}

export function planStoryRestore({
  current,
  backup,
}: {
  current: StorySnapshot;
  backup: StorySnapshot;
}): { action: "noop" | "restore"; diff: string[] } {
  const diff = FIELDS.filter(
    (field) => canonicalJson(current[field]) !== canonicalJson(backup[field]),
  );
  return diff.length === 0 ? { action: "noop", diff: [] } : { action: "restore", diff };
}

export function contentPayload(content: StoryContent): ContentPayload {
  return {
    seoTitle: content.seoTitle,
    seoDescription: content.seoDescription,
    bodyHtml: content.bodyHtml,
    faqs: content.faqs,
    factSheet: content.factSheet ?? null,
  };
}

export function snapshotPayload(snapshot: StorySnapshot): ContentPayload {
  return {
    seoTitle: snapshot.seoTitle ?? "",
    seoDescription: snapshot.seoDescription ?? "",
    bodyHtml: snapshot.bodyHtml,
    faqs: snapshot.faqs,
    factSheet: snapshot.factSheet,
  };
}

export function hashPayload(payload: ContentPayload): string {
  return createHash("sha256").update(canonicalJson(payload)).digest("hex");
}

/** JSON estable: el orden de claves de jsonb no debe crear diffs falsos. */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export function planStoryUpdate({
  current,
  next,
  appliedHash,
}: {
  current: StorySnapshot;
  next: StoryContent;
  appliedHash?: string;
}): StoryUpdatePlan {
  const currentPayload = snapshotPayload(current);

  if (appliedHash && hashPayload(currentPayload) !== appliedHash) {
    return {
      action: "conflict",
      diff: ["the database content changed since the last apply; use --force to overwrite"],
    };
  }

  const nextPayload = contentPayload(next);
  const diff = FIELDS.filter(
    (field) => canonicalJson(currentPayload[field]) !== canonicalJson(nextPayload[field]),
  );

  return diff.length === 0 ? { action: "noop", diff: [] } : { action: "update", diff };
}

export function countWords(html: string): number {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-zA-Z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return text ? text.split(" ").length : 0;
}
