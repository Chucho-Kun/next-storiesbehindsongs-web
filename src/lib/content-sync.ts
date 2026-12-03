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

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELDS = ["seoTitle", "seoDescription", "bodyHtml", "faqs", "factSheet"] as const;

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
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

  const band = typeof record.band === "string" && SLUG.test(record.band) ? record.band : null;
  if (!band) errors.push("band must be a kebab-case slug");

  const song = typeof record.song === "string" && SLUG.test(record.song) ? record.song : null;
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
