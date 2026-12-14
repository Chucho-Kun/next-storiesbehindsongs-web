import { homedir } from "node:os";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  BEATLES_BAND_SLUG,
  BEATLES_CHANNEL_ID,
  BEATLES_PLAYLIST_ID,
  loadBeatlesOverrides,
  parseBeatlesPlaylist,
  parseSongFromDescription,
  type BeatlesPlaylist,
  type BeatlesPlaylistVideo,
} from "../src/lib/top-beatles-songs";

const OUTPUT_PATH = join(process.cwd(), "content", "top-beatles-songs.json");

type ChannelsConfig = {
  channels?: Record<
    string,
    { client_file?: string; clientFile?: string; token_file?: string; tokenFile?: string }
  >;
};

type PlaylistResponse = {
  items?: Array<{
    id: string;
    snippet?: { channelId?: string; title?: string };
    contentDetails?: { itemCount?: number };
  }>;
  error?: { message?: string };
};

type PlaylistItemsResponse = {
  nextPageToken?: string;
  items?: Array<{
    contentDetails?: { videoId?: string };
    snippet?: { resourceId?: { videoId?: string }; title?: string };
  }>;
  error?: { message?: string };
};

type VideosResponse = {
  items?: Array<{
    id: string;
    snippet?: { title?: string; description?: string; publishedAt?: string };
  }>;
  error?: { message?: string };
};

function hasApplyFlag(): boolean {
  return process.argv.slice(2).includes("--apply");
}

function compareShape(playlist: Omit<BeatlesPlaylist, "updatedAt">) {
  return JSON.stringify({
    version: playlist.version,
    playlistId: playlist.playlistId,
    band: playlist.band,
    videos: playlist.videos,
  });
}

async function accessToken(): Promise<string> {
  const configPath =
    process.env.YOUTUBE_CHANNELS_CONFIG ??
    join(homedir(), ".config", "gcloud", "youtube", "channels.json");
  const config = JSON.parse(await readFile(configPath, "utf8")) as ChannelsConfig;
  const channel = config.channels?.stories;
  if (!channel) {
    throw new Error(`${configPath}: missing channels.stories`);
  }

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

async function api<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok || body.error) {
    throw new Error(`YouTube API error: ${body.error?.message ?? response.status}`);
  }
  return body;
}

async function fetchPlaylistVideos(token: string): Promise<BeatlesPlaylistVideo[]> {
  const playlistUrl = new URL("https://www.googleapis.com/youtube/v3/playlists");
  playlistUrl.searchParams.set("part", "snippet,contentDetails");
  playlistUrl.searchParams.set("id", BEATLES_PLAYLIST_ID);
  const playlist = await api<PlaylistResponse>(playlistUrl.toString(), token);
  const meta = playlist.items?.[0];
  if (!meta) throw new Error(`Playlist ${BEATLES_PLAYLIST_ID} not found`);
  if (meta.snippet?.channelId !== BEATLES_CHANNEL_ID) {
    throw new Error(
      `Playlist ${BEATLES_PLAYLIST_ID} belongs to ${meta.snippet?.channelId ?? "unknown"}, expected ${BEATLES_CHANNEL_ID}`,
    );
  }

  const ids: string[] = [];
  let pageToken = "";
  do {
    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    url.searchParams.set("part", "snippet,contentDetails");
    url.searchParams.set("playlistId", BEATLES_PLAYLIST_ID);
    url.searchParams.set("maxResults", "50");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const page = await api<PlaylistItemsResponse>(url.toString(), token);
    for (const item of page.items ?? []) {
      const videoId =
        item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId;
      const title = item.snippet?.title ?? "";
      if (!videoId) continue;
      if (title === "Private video" || title === "Deleted video") continue;
      ids.push(videoId);
    }
    pageToken = page.nextPageToken ?? "";
  } while (pageToken);

  if (ids.length === 0) throw new Error("The playlist has no public videos");

  const videoById = new Map<
    string,
    { title: string; description: string; publishedAt?: string }
  >();
  for (let index = 0; index < ids.length; index += 50) {
    const batch = ids.slice(index, index + 50);
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "snippet");
    url.searchParams.set("id", batch.join(","));
    const response = await api<VideosResponse>(url.toString(), token);
    for (const item of response.items ?? []) {
      videoById.set(item.id, {
        title: item.snippet?.title ?? "",
        description: item.snippet?.description ?? "",
        ...(item.snippet?.publishedAt
          ? { publishedAt: item.snippet.publishedAt }
          : {}),
      });
    }
  }

  const overrides = await loadBeatlesOverrides();
  const videos: BeatlesPlaylistVideo[] = [];

  for (const youtubeId of ids) {
    const video = videoById.get(youtubeId);
    if (!video) {
      console.warn(`warn: video ${youtubeId} not returned by videos.list; skipped`);
      continue;
    }

    const parsed = parseSongFromDescription(video.description);
    if (!parsed) {
      console.warn(
        `warn: ${youtubeId} description does not match "<Song> by #thebeatles"; using title`,
      );
    }
    const songRaw = (parsed ?? video.title.slice(0, 120)).trim();
    const song = overrides[youtubeId]?.song ?? songRaw;

    videos.push({
      youtubeId,
      song,
      songRaw,
      title: video.title,
      ...(video.publishedAt ? { publishedAt: video.publishedAt } : {}),
    });
  }

  const known = new Set(ids);
  for (const youtubeId of Object.keys(overrides)) {
    if (!known.has(youtubeId)) {
      console.warn(`warn: override ${youtubeId} is not in the playlist`);
    }
  }

  if (videos.length === 0) throw new Error("No videos could be resolved");
  return videos;
}

async function main() {
  const apply = hasApplyFlag();
  const token = await accessToken();
  const videos = await fetchPlaylistVideos(token);

  const next: Omit<BeatlesPlaylist, "updatedAt"> = {
    version: 1,
    playlistId: BEATLES_PLAYLIST_ID,
    band: BEATLES_BAND_SLUG,
    videos,
  };

  let currentRaw: string | null = null;
  try {
    currentRaw = await readFile(OUTPUT_PATH, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  let current: BeatlesPlaylist | null = null;
  if (currentRaw) {
    const parsed = parseBeatlesPlaylist(JSON.parse(currentRaw));
    if (!parsed.ok) {
      throw new Error(
        `content/top-beatles-songs.json is invalid: ${parsed.errors.join("; ")}`,
      );
    }
    current = parsed.value;
  }

  if (current && compareShape(current) === compareShape(next)) {
    console.log(`noop: ${videos.length} videos unchanged in ${OUTPUT_PATH}`);
    return;
  }

  const updatedAt = new Date().toISOString().slice(0, 10);
  const payload: BeatlesPlaylist = { ...next, updatedAt };

  if (!apply) {
    console.log(
      `dry-run: would write ${videos.length} videos to ${OUTPUT_PATH} (run with --apply)`,
    );
    return;
  }

  const parsed = parseBeatlesPlaylist(payload);
  if (!parsed.ok) {
    throw new Error(`Generated playlist is invalid: ${parsed.errors.join("; ")}`);
  }

  await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`wrote ${videos.length} videos to ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
