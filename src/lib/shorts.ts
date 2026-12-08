/**
 * Inventario curado de shorts y reglas de elegibilidad (SPEC 24). El JSON se
 * mantiene a mano en `content/shorts/en.json`; aquí solo vive la validación
 * pura que comparten el seed y las pruebas.
 */

export type ShortEntry = {
  band: string;
  song: string;
  youtubeId: string;
  title: string;
  description: string;
  youtubeTitle?: string;
  publishedAt: string;
  durationSeconds: number;
};

export type ShortsInventory = {
  version: 1;
  channel: string;
  shorts: ShortEntry[];
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
/** ISO 8601 con zona: `Z` o un desfase `±hh:mm` (SPEC 24). */
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export const SHORT_LIMITS = {
  title: 100,
  descriptionMin: 40,
  descriptionMax: 300,
  durationMin: 1,
  durationMax: 180,
} as const;

/** Banda en alcance de la primera entrega (SPEC 24). */
export const SHORTS_SCOPE_BAND = "michael-jackson";

function trimmed(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text.length > 0 ? text : null;
}

/** Campos de `stories` que abren una página de short. */
export type ShortFields = {
  shortId: string | null;
  shortTitle: string | null;
  shortDescription: string | null;
  shortPublishedAt: Date | null;
  shortDurationSeconds: number | null;
};

export type CompleteShort = {
  [K in keyof ShortFields]: NonNullable<ShortFields[K]>;
};

/** Variante sin `StoryDetail` para filas parciales, como las del sitemap. */
export function hasCompleteShort(fields: ShortFields): fields is ShortFields & CompleteShort {
  return Boolean(
    fields.shortId &&
      fields.shortTitle &&
      fields.shortDescription &&
      fields.shortPublishedAt &&
      fields.shortDurationSeconds,
  );
}

export function parseShortsInventory(value: unknown): ParseResult<ShortsInventory> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["inventory must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  if (record.version !== 1) errors.push("version must be 1");

  const channel = trimmed(record.channel);
  if (!channel) errors.push("channel must be a non-empty string");

  if (!Array.isArray(record.shorts) || record.shorts.length === 0) {
    errors.push("shorts must be a non-empty array");
    return { ok: false, errors };
  }

  const shorts: ShortEntry[] = [];
  const songs = new Map<string, number>();
  const titles = new Map<string, number>();
  const descriptions = new Map<string, number>();

  record.shorts.forEach((raw, index) => {
    const prefix = `shorts[${index}]`;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      errors.push(`${prefix} must be an object`);
      return;
    }

    const row = raw as Record<string, unknown>;
    const before = errors.length;
    const band = trimmed(row.band);
    const song = trimmed(row.song);
    const youtubeId = trimmed(row.youtubeId);
    const title = trimmed(row.title);
    const description = trimmed(row.description);

    if (!band || !SLUG.test(band)) {
      errors.push(`${prefix}.band must be a kebab-case slug`);
    } else if (band !== SHORTS_SCOPE_BAND) {
      errors.push(`${prefix}.band must be ${SHORTS_SCOPE_BAND} in this phase`);
    }
    if (!song || !SLUG.test(song)) errors.push(`${prefix}.song must be a kebab-case slug`);
    if (!youtubeId || !YOUTUBE_ID.test(youtubeId)) {
      errors.push(`${prefix}.youtubeId must be 11 characters (letters, digits, _ or -)`);
    }

    if (!title) {
      errors.push(`${prefix}.title is required`);
    } else if (title.length > SHORT_LIMITS.title) {
      errors.push(`${prefix}.title must be <= ${SHORT_LIMITS.title} characters`);
    }

    if (!description) {
      errors.push(`${prefix}.description is required`);
    } else if (
      description.length < SHORT_LIMITS.descriptionMin ||
      description.length > SHORT_LIMITS.descriptionMax
    ) {
      errors.push(
        `${prefix}.description must be ${SHORT_LIMITS.descriptionMin}-${SHORT_LIMITS.descriptionMax} characters`,
      );
    } else if (/[\r\n]/.test(description)) {
      errors.push(`${prefix}.description must be 1-2 sentences (no line breaks)`);
    }

    const publishedAt = trimmed(row.publishedAt);
    if (!publishedAt || !ISO_WITH_ZONE.test(publishedAt) || Number.isNaN(Date.parse(publishedAt))) {
      errors.push(`${prefix}.publishedAt must be an ISO 8601 date with a timezone`);
    }

    const durationSeconds = row.durationSeconds;
    if (
      typeof durationSeconds !== "number" ||
      !Number.isInteger(durationSeconds) ||
      durationSeconds < SHORT_LIMITS.durationMin ||
      durationSeconds > SHORT_LIMITS.durationMax
    ) {
      errors.push(
        `${prefix}.durationSeconds must be an integer between ${SHORT_LIMITS.durationMin} and ${SHORT_LIMITS.durationMax}`,
      );
    }

    let youtubeTitle: string | undefined;
    if (row.youtubeTitle !== undefined && row.youtubeTitle !== null) {
      youtubeTitle = trimmed(row.youtubeTitle) ?? undefined;
      if (!youtubeTitle) errors.push(`${prefix}.youtubeTitle must be a non-empty string`);
    }

    if (band && song && SLUG.test(band) && SLUG.test(song)) {
      const key = `${band}/${song}`;
      const previous = songs.get(key);
      if (previous !== undefined) {
        errors.push(`${prefix} duplicates ${key} from shorts[${previous}]`);
      } else {
        songs.set(key, index);
      }
    }

    if (title) {
      const previous = titles.get(title.toLowerCase());
      if (previous !== undefined) {
        errors.push(`${prefix}.title duplicates shorts[${previous}].title`);
      } else {
        titles.set(title.toLowerCase(), index);
      }
    }

    if (description) {
      const previous = descriptions.get(description.toLowerCase());
      if (previous !== undefined) {
        errors.push(`${prefix}.description duplicates shorts[${previous}].description`);
      } else {
        descriptions.set(description.toLowerCase(), index);
      }
    }

    if (errors.length === before) {
      shorts.push({
        band: band!,
        song: song!,
        youtubeId: youtubeId!,
        title: title!,
        description: description!,
        ...(youtubeTitle ? { youtubeTitle } : {}),
        publishedAt: publishedAt!,
        durationSeconds: durationSeconds as number,
      });
    }
  });

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: { version: 1, channel: channel!, shorts },
  };
}
