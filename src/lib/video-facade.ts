/**
 * Datos puros de la fachada de YouTube. El HTML inicial solo lleva la
 * miniatura y un enlace real; el iframe se inserta al hacer clic (SPEC 22).
 */
export type VideoLocation =
  | "story_video"
  | "album_video"
  | "video_page"
  | "short_page"
  | "top_beatles_songs";

/** `maxresdefault` no existe para todos los videos; `hqdefault` es el respaldo. */
export function youtubeThumbnails(youtubeId: string): string[] {
  return [
    `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
  ];
}

/**
 * Miniatura del short (SPEC 24): `hqdefault` siempre. Los Shorts verticales no
 * garantizan `maxresdefault` y un 404 deja la fachada sin imagen.
 */
export function youtubeShortThumbnail(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

/**
 * Miniatura vertical del short (SPEC 32): `oar2` es 720×1280 cuando existe y
 * `hqdefault` queda como respaldo para no dejar la fachada sin imagen.
 */
export function youtubeVerticalThumbnails(youtubeId: string): string[] {
  return [
    `https://i.ytimg.com/vi/${youtubeId}/oar2.jpg`,
    youtubeShortThumbnail(youtubeId),
  ];
}

/** Destino del enlace cuando JavaScript no está disponible. */
export function youtubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`;
}

export function youtubePlaylistUrl(playlistId: string): string {
  return `https://www.youtube.com/playlist?list=${playlistId}`;
}

export function youtubePlaylistEmbedUrl(
  playlistId: string,
  videoId?: string | null,
  origin?: string,
): string {
  const base = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}`
    : "https://www.youtube-nocookie.com/embed/videoseries";
  const params = new URLSearchParams({
    list: playlistId,
    autoplay: "1",
    enablejsapi: "1",
  });
  if (origin) params.set("origin", origin);
  return `${base}?${params.toString()}`;
}

/** Origenes desde los que YouTube envia los mensajes del widget embebido. */
export function isYouTubeWidgetOrigin(origin: string): boolean {
  return (
    origin === "https://www.youtube-nocookie.com" ||
    origin === "https://www.youtube.com"
  );
}

/**
 * Extrae el `video_id` que reproduce el iframe de YouTube a partir de sus
 * mensajes `infoDelivery`/`onStateChange` (enablejsapi=1, sin cargar el script
 * de la IFrame API). Devuelve `null` para mensajes ajenos o mal formados.
 */
export function youtubeWidgetVideoId(data: unknown): string | null {
  if (typeof data !== "string") return null;
  let payload: unknown;
  try {
    payload = JSON.parse(data);
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }
  const record = payload as Record<string, unknown>;
  if (record.event !== "infoDelivery" && record.event !== "onStateChange") {
    return null;
  }
  const info = record.info;
  if (!info || typeof info !== "object" || Array.isArray(info)) return null;
  const videoData = (info as Record<string, unknown>).videoData;
  if (!videoData || typeof videoData !== "object" || Array.isArray(videoData)) {
    return null;
  }
  const videoId = (videoData as Record<string, unknown>).video_id;
  return typeof videoId === "string" && /^[A-Za-z0-9_-]{11}$/.test(videoId)
    ? videoId
    : null;
}

export function videoPlayParams(youtubeId: string, location: VideoLocation) {
  return { youtube_id: youtubeId, location };
}

export function playlistPlayParams(playlistId: string, location: VideoLocation) {
  return { youtube_playlist_id: playlistId, location };
}

/** Inicio de reproducción desde una pista concreta de la playlist del álbum. */
export function playlistTrackPlayParams(
  playlistId: string,
  youtubeId: string,
  location: VideoLocation,
) {
  return {
    youtube_id: youtubeId,
    youtube_playlist_id: playlistId,
    location,
  };
}
