import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  parseAlbumPlaylists,
  type AlbumPlaylistsSnapshot,
} from "./album-playlists";

export const ALBUM_PLAYLISTS_PATH = join(
  process.cwd(),
  "content",
  "album-playlists.json",
);

/**
 * Carga el snapshot versionado. Devuelve `null` si el archivo no existe o no es
 * válido, para que la página de álbum degrade sin Tracklist ni error visible.
 */
export async function loadAlbumPlaylists(
  path = ALBUM_PLAYLISTS_PATH,
): Promise<AlbumPlaylistsSnapshot | null> {
  try {
    const raw = await readFile(path, "utf8");
    const parsed = parseAlbumPlaylists(JSON.parse(raw));
    if (!parsed.ok) {
      console.error(`album-playlists: invalid snapshot at ${path}:`, parsed.errors.join("; "));
      return null;
    }
    return parsed.value;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException | undefined)?.code;
    if (code !== "ENOENT") {
      console.error(`album-playlists: could not load ${path}:`, error);
    }
    return null;
  }
}
