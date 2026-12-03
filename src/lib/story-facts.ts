export type FactSource = { label: string; url: string };

export type StoryFactSheet = {
  songwriters: string[];
  producers?: string[];
  releaseDate?: string;
  label?: string;
  chartPeak?: string;
  recordedAt?: string;
  sources: FactSource[];
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const MAX_TEXT = 120;
const MAX_URL = 500;
const MAX_SOURCES = 6;

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_TEXT ? trimmed : null;
}

function textList(value: unknown, min: number, max: number): string[] | null {
  if (!Array.isArray(value) || value.length < min || value.length > max) return null;

  const items: string[] = [];
  for (const item of value) {
    const value = text(item);
    if (!value) return null;
    items.push(value);
  }
  return items;
}

function optionalText(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") return undefined;
  return text(value) ?? undefined;
}

function httpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL) return null;
  try {
    return new URL(trimmed).protocol === "https:" ? trimmed : null;
  } catch {
    return null;
  }
}

function parseSources(value: unknown): FactSource[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_SOURCES) return null;

  const sources: FactSource[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const record = item as Record<string, unknown>;
    const label = text(record.label);
    const url = httpsUrl(record.url);
    if (!label || !url) return null;
    sources.push({ label, url });
  }
  return sources;
}

export function parseStoryFactSheet(value: unknown): ParseResult<StoryFactSheet> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["fact sheet must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  const songwriters = textList(record.songwriters, 1, 8);
  if (!songwriters) errors.push("songwriters must be 1-8 non-empty strings");

  const producers =
    record.producers === undefined ? undefined : textList(record.producers, 0, 8);
  if (record.producers !== undefined && !producers) {
    errors.push("producers must be up to 8 non-empty strings");
  }

  const releaseDate = optionalText(record.releaseDate);
  if (record.releaseDate !== undefined && record.releaseDate !== "" && !releaseDate) {
    errors.push("releaseDate must be a non-empty string");
  }
  if (releaseDate && !/^\d{4}-\d{2}-\d{2}$/.test(releaseDate)) {
    errors.push("releaseDate must use YYYY-MM-DD");
  }

  const sources = parseSources(record.sources);
  if (!sources) errors.push(`sources must be 1-${MAX_SOURCES} https sources`);

  if (errors.length > 0 || !songwriters || !sources) {
    return { ok: false, errors: errors.length > 0 ? errors : ["invalid fact sheet"] };
  }

  const result: StoryFactSheet = { songwriters, sources };
  if (producers && producers.length > 0) result.producers = producers;

  const label = optionalText(record.label);
  if (label) result.label = label;
  const chartPeak = optionalText(record.chartPeak);
  if (chartPeak) result.chartPeak = chartPeak;
  const recordedAt = optionalText(record.recordedAt);
  if (recordedAt) result.recordedAt = recordedAt;
  if (releaseDate) result.releaseDate = releaseDate;

  return { ok: true, value: result };
}
