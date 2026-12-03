export type AlbumSource = { label: string; url: string };

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const MAX_TEXT = 120;
const MAX_URL = 500;
const MAX_SOURCES = 6;

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_TEXT ? trimmed : null;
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

export function parseAlbumSources(value: unknown): ParseResult<AlbumSource[]> {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_SOURCES) {
    return { ok: false, errors: [`sources must be 1-${MAX_SOURCES} entries`] };
  }

  const sources: AlbumSource[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { ok: false, errors: ["each source must be an object"] };
    }
    const record = item as Record<string, unknown>;
    const label = text(record.label);
    const url = httpsUrl(record.url);
    if (!label || !url) {
      return { ok: false, errors: ["each source needs a label and an https url"] };
    }
    sources.push({ label, url });
  }

  return { ok: true, value: sources };
}
