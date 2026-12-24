const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID = /^[A-Za-z0-9_-]{12,64}$/;

export type AlbumPlaylistItem = {
  videoId: string;
  position: number;
  title: string;
  durationSeconds: number | null;
};

export type AlbumPlaylist = {
  playlistId: string;
  title: string;
  items: AlbumPlaylistItem[];
};

export type AlbumPlaylistsSnapshot = {
  version: 1;
  generatedAt: string;
  playlists: Record<string, AlbumPlaylist>;
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

/** Convierte `PT4M13S` (o con horas/días) a segundos; `null` si no es válido. */
export function parseIsoDurationSeconds(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const match = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(
    value.trim(),
  );
  if (!match) return null;
  const [, days, hours, minutes, seconds] = match;
  if (!days && !hours && !minutes && !seconds) return null;
  return (
    Number(days ?? 0) * 86400 +
    Number(hours ?? 0) * 3600 +
    Number(minutes ?? 0) * 60 +
    Number(seconds ?? 0)
  );
}

/** Duración ISO 8601 para JSON-LD (`PT4M23S`); `null` si no es un entero válido. */
export function secondsToIsoDuration(value: number | null | undefined): string | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }
  const total = Math.floor(value);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  let out = "PT";
  if (hours > 0) out += `${hours}H`;
  if (minutes > 0) out += `${minutes}M`;
  if (seconds > 0 || (hours === 0 && minutes === 0)) out += `${seconds}S`;
  return out;
}

/** Formato visible `m:ss` o `h:mm:ss`; em dash cuando no hay duración. */
export function formatDuration(seconds: number | null | undefined): string {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) {
    return "—";
  }
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

export function parseAlbumPlaylists(value: unknown): ParseResult<AlbumPlaylistsSnapshot> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["album playlists must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  if (record.version !== 1) errors.push("version must be 1");
  if (typeof record.generatedAt !== "string" || record.generatedAt.trim() === "") {
    errors.push("generatedAt must be a non-empty string");
  }

  const playlistsRaw = record.playlists;
  if (
    !playlistsRaw ||
    typeof playlistsRaw !== "object" ||
    Array.isArray(playlistsRaw)
  ) {
    errors.push("playlists must be an object");
    return { ok: false, errors };
  }

  const playlists: Record<string, AlbumPlaylist> = {};

  for (const [key, rawPlaylist] of Object.entries(
    playlistsRaw as Record<string, unknown>,
  )) {
    if (!PLAYLIST_ID.test(key)) {
      errors.push(`${key}: invalid playlistId key`);
      continue;
    }
    if (!rawPlaylist || typeof rawPlaylist !== "object" || Array.isArray(rawPlaylist)) {
      errors.push(`${key}: playlist must be an object`);
      continue;
    }
    const entry = rawPlaylist as Record<string, unknown>;
    if (entry.playlistId !== key) {
      errors.push(`${key}: playlistId mismatch`);
    }
    const title = typeof entry.title === "string" ? entry.title : null;
    if (title === null) errors.push(`${key}: title must be a string`);

    if (!Array.isArray(entry.items) || entry.items.length === 0) {
      errors.push(`${key}: items must be a non-empty array`);
      continue;
    }

    const items: AlbumPlaylistItem[] = [];
    const seenVideoIds = new Set<string>();
    for (const [index, rawItem] of entry.items.entries()) {
      if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
        errors.push(`${key}[${index}]: item must be an object`);
        continue;
      }
      const item = rawItem as Record<string, unknown>;
      const videoId = typeof item.videoId === "string" ? item.videoId : "";
      if (!YOUTUBE_ID.test(videoId)) {
        errors.push(`${key}[${index}]: invalid videoId`);
      } else if (seenVideoIds.has(videoId)) {
        errors.push(`${key}[${index}]: duplicate videoId ${videoId}`);
      } else {
        seenVideoIds.add(videoId);
      }
      const position = item.position;
      if (
        typeof position !== "number" ||
        !Number.isInteger(position) ||
        position < 0
      ) {
        errors.push(`${key}[${index}]: position must be a non-negative integer`);
      }
      const itemTitle = typeof item.title === "string" ? item.title : "";
      if (itemTitle.trim() === "") {
        errors.push(`${key}[${index}]: title must be a non-empty string`);
      }
      const duration = item.durationSeconds;
      if (
        duration !== null &&
        (typeof duration !== "number" ||
          !Number.isInteger(duration) ||
          duration < 0)
      ) {
        errors.push(`${key}[${index}]: durationSeconds must be a non-negative integer or null`);
      }
      items.push({
        videoId,
        position: typeof position === "number" ? position : index,
        title: itemTitle,
        durationSeconds: typeof duration === "number" ? duration : null,
      });
    }

    playlists[key] = {
      playlistId: key,
      title: title ?? "",
      items,
    };
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      version: 1,
      generatedAt: String(record.generatedAt),
      playlists,
    },
  };
}

/** Devuelve la playlist del snapshot o `null` si no existe o está vacía. */
export function getAlbumPlaylist(
  snapshot: AlbumPlaylistsSnapshot | null | undefined,
  playlistId: string,
): AlbumPlaylist | null {
  const playlist = snapshot?.playlists?.[playlistId];
  if (!playlist || playlist.items.length === 0) return null;
  return playlist;
}


