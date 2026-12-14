import type { MetadataRoute } from "next";
import { AUTHOR_PATH } from "@/lib/author";
import { SITE_URL } from "@/lib/analytics";
import { hasCompleteShort } from "@/lib/shorts";
import { loadBeatlesPlaylist } from "@/lib/top-beatles-songs";
import { listTopSongs } from "@/lib/top-songs";
import {
  getAllAlbumsForSitemap,
  getAllBandSlugs,
  getAllStoriesForSitemap,
  getAllTagSlugs,
} from "@/db/queries";

const base = SITE_URL.replace(/\/$/, "");

// Un álbum nuevo entra al sitemap sin redeploy.
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stories, bandSlugs, tagSlugs, albums, topSongLists, beatlesPlaylist] =
    await Promise.all([
      getAllStoriesForSitemap(),
      getAllBandSlugs(),
      getAllTagSlugs(),
      getAllAlbumsForSitemap(),
      listTopSongs(),
      loadBeatlesPlaylist(),
    ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/bands/`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/videos/`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/tags/`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}${AUTHOR_PATH}`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/about/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/contact/`, changeFrequency: "yearly", priority: 0.3 },
    {
      url: `${base}/notice-of-privacy/`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  const bandPages: MetadataRoute.Sitemap = bandSlugs.map((band) => ({
    url: `${base}/bands/${band}/`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const tagPages: MetadataRoute.Sitemap = tagSlugs.map((tag) => ({
    url: `${base}/tags/${tag}/`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const storyPages: MetadataRoute.Sitemap = stories.flatMap((story) => {
    const pages: MetadataRoute.Sitemap = [
      {
        url: `${base}/read/${story.band}/${story.song}/`,
        lastModified: story.publishedAt,
        changeFrequency: "monthly" as const,
        priority: 0.9,
      },
      {
        url: `${base}/videos/${story.band}/${story.song}/`,
        lastModified: story.publishedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
    ];

    // Solo las historias con short curado completo abren página propia (SPEC 24).
    if (hasCompleteShort(story)) {
      pages.push({
        url: `${base}/videoclip/${story.band}/${story.song}/`,
        lastModified: story.shortPublishedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      });
    }

    return pages;
  });

  const albumPages: MetadataRoute.Sitemap = albums.map((album) => ({
    url: `${base}/albums/${album.band}/${album.album}/`,
    lastModified: album.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const topSongPages: MetadataRoute.Sitemap = topSongLists.map((list) => ({
    url: `${base}/bands/${list.band}/top-20/`,
    lastModified: new Date(`${list.updatedAt}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const beatlesTopSongsPage: MetadataRoute.Sitemap = [
    {
      url: `${base}/top-the-beatles-songs/`,
      lastModified: new Date(`${beatlesPlaylist.updatedAt}T00:00:00.000Z`),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  return [
    ...staticPages,
    ...bandPages,
    ...tagPages,
    ...storyPages,
    ...albumPages,
    ...topSongPages,
    ...beatlesTopSongsPage,
  ];
}
