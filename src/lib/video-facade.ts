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

export function youtubePlaylistEmbedUrl(playlistId: string): string {
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}&autoplay=1`;
}

export function videoPlayParams(youtubeId: string, location: VideoLocation) {
  return { youtube_id: youtubeId, location };
}

export function playlistPlayParams(playlistId: string, location: VideoLocation) {
  return { youtube_playlist_id: playlistId, location };
}
