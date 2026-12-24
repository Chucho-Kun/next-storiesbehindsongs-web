import "dotenv/config";
import { readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { albums, bands } from "../src/db/schema";
import {
  parseAlbumPlaylists,
  parseIsoDurationSeconds,
  type AlbumPlaylist,
  type AlbumPlaylistItem,
  type AlbumPlaylistsSnapshot,
} from "../src/lib/album-playlists";
import { ALBUM_PLAYLISTS_PATH } from "../src/lib/album-playlists-server";
import { parseYouTubeSource } from "../src/lib/youtube";

type ChannelsConfig = {
  channels?: Record<
    string,
    { client_file?: string; clientFile?: string; token_file?: string; tokenFile?: string }
  >;
};

type PlaylistItemsResponse = {
  nextPageToken?: string;
  items?: Array<{
    contentDetails?: { videoId?: string };
    snippet?: { title?: string; position?: number };
  }>;
};

type VideosResponse = {
  items?: Array<{
    id?: string;
    contentDetails?: { duration?: string };
  }>;
};

type PlaylistsResponse = {
  items?: Array<{
    id?: string;
    snippet?: { title?: string };
  }>;
};

async function accessToken(): Promise<string> {
  const configPath =
    process.env.YOUTUBE_CHANNELS_CONFIG ??
    join(homedir(), ".config", "gcloud", "youtube", "channels.json");
  const config = JSON.parse(await readFile(configPath, "utf8")) as ChannelsConfig;
  const channel = config.channels?.stories;
  if (!channel) throw new Error(`${configPath}: missing channels.stories`);

  const clientFile = channel.client_file ?? channel.clientFile;
  const tokenFile = channel.token_file ?? channel.tokenFile;
  if (!clientFile || !tokenFile) {
    throw new Error(`${configPath}: stories requires client_file and token_file`);
  }

  const rawClient = JSON.parse(await readFile(clientFile, "utf8")) as {
    installed?: { client_id: string; client_secret: string };
    web?: { client_id: string; client_secret: string };
  };
  const client = rawClient.installed ?? rawClient.web;
  if (!client) throw new Error(`${clientFile}: unsupported OAuth client file`);

  const token = JSON.parse(await readFile(tokenFile, "utf8")) as {
    refresh_token?: string;
  };
  if (!token.refresh_token) throw new Error(`${tokenFile}: missing refresh_token`);

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: client.client_id,
      client_secret: client.client_secret,
      refresh_token: token.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  const body = (await response.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!response.ok || !body.access_token) {
    throw new Error(
      `YouTube OAuth refresh failed: ${body.error_description ?? body.error ?? response.status}`,
    );
  }
  return body.access_token;
}

async function api<T>(url: URL, token: string): Promise<T> {
  const response = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok || body.error) {
    throw new Error(`YouTube API error: ${body.error?.message ?? response.status}`);
  }
  return body;
}

async function fetchPlaylistTitle(playlistId: string, token: string): Promise<string> {
  const url = new URL("https://www.googleapis.com/youtube/v3/playlists");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("id", playlistId);
  const data = await api<PlaylistsResponse>(url, token);
  const title = data.items?.find((item) => item.id === playlistId)?.snippet?.title;
  if (typeof title !== "string" || title.trim() === "") {
    throw new Error(`${playlistId}: missing playlist title`);
  }
  return title.trim();
}

async function fetchPlaylistItems(
  playlistId: string,
  token: string,
): Promise<Array<{ videoId: string; title: string }>> {
  const items: Array<{ videoId: string; title: string }> = [];
  let pageToken: string | undefined;

  do {
    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    url.searchParams.set("part", "contentDetails,snippet");
    url.searchParams.set("playlistId", playlistId);
    url.searchParams.set("maxResults", "50");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const data = await api<PlaylistItemsResponse>(url, token);
    for (const item of data.items ?? []) {
      const videoId = item.contentDetails?.videoId;
      const title = item.snippet?.title;
      if (typeof videoId !== "string" || videoId === "") {
        throw new Error(`${playlistId}: item without videoId`);
      }
      if (typeof title !== "string" || title.trim() === "") {
        throw new Error(`${playlistId}: item ${videoId} without title`);
      }
      items.push({ videoId, title });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  if (items.length === 0) {
    throw new Error(`${playlistId}: playlist returned no items`);
  }
  return items;
}

async function fetchDurations(
  videoIds: string[],
  token: string,
): Promise<Map<string, number>> {
  const durations = new Map<string, number>();
  for (let index = 0; index < videoIds.length; index += 50) {
    const batch = videoIds.slice(index, index + 50);
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "contentDetails");
    url.searchParams.set("id", batch.join(","));
    url.searchParams.set("maxResults", "50");
    const data = await api<VideosResponse>(url, token);
    for (const item of data.items ?? []) {
      const seconds = parseIsoDurationSeconds(item.contentDetails?.duration);
      if (item.id && seconds !== null) durations.set(item.id, seconds);
    }
  }
  return durations;
}

function playlistIdsFromAlbums(
  rows: Array<{ bandSlug: string; albumSlug: string; url: string }>,
): Array<{ playlistId: string; bandSlug: string; albumSlug: string }> {
  const seen = new Set<string>();
  const result: Array<{ playlistId: string; bandSlug: string; albumSlug: string }> = [];
  for (const row of rows) {
    const source = parseYouTubeSource(row.url);
    if (!source || source.kind !== "playlist") continue;
    if (seen.has(source.id)) continue;
    seen.add(source.id);
    result.push({
      playlistId: source.id,
      bandSlug: row.bandSlug,
      albumSlug: row.albumSlug,
    });
  }
  return result;
}

async function main() {
  const token = await accessToken();
  const rows = await db
    .select({ bandSlug: bands.slug, albumSlug: albums.slug, url: albums.url })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id))
    .orderBy(bands.slug, albums.slug);

  const playlistRefs = playlistIdsFromAlbums(rows);
  if (playlistRefs.length === 0) {
    throw new Error("No playlist albums found in database");
  }

  const playlists: Record<string, AlbumPlaylist> = {};
  let totalItems = 0;

  for (const ref of playlistRefs) {
    const [title, rawItems] = await Promise.all([
      fetchPlaylistTitle(ref.playlistId, token),
      fetchPlaylistItems(ref.playlistId, token),
    ]);
    const durations = await fetchDurations(
      rawItems.map((item) => item.videoId),
      token,
    );
    const items: AlbumPlaylistItem[] = rawItems.map((item, index) => ({
      videoId: item.videoId,
      position: index,
      title: item.title,
      durationSeconds: durations.get(item.videoId) ?? null,
    }));
    playlists[ref.playlistId] = {
      playlistId: ref.playlistId,
      title,
      items,
    };
    totalItems += items.length;
    console.log(
      `${ref.bandSlug}/${ref.albumSlug} ${ref.playlistId}: ${items.length} items`,
    );
  }

  const snapshot: AlbumPlaylistsSnapshot = {
    version: 1,
    generatedAt: new Date().toISOString(),
    playlists,
  };

  const validation = parseAlbumPlaylists(snapshot);
  if (!validation.ok) {
    throw new Error(`Generated snapshot is invalid: ${validation.errors.join("; ")}`);
  }

  const tmpPath = `${ALBUM_PLAYLISTS_PATH}.tmp`;
  await writeFile(tmpPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  await rename(tmpPath, ALBUM_PLAYLISTS_PATH);
  console.log(
    `Wrote ${ALBUM_PLAYLISTS_PATH}: ${playlistRefs.length} playlists, ${totalItems} items`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
