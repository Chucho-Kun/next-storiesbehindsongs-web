import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/analytics";
import {
  getAllBandSlugs,
  getAllStoriesForSitemap,
  getAllTagSlugs,
} from "@/db/queries";

const base = SITE_URL.replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stories, bandSlugs, tagSlugs] = await Promise.all([
    getAllStoriesForSitemap(),
    getAllBandSlugs(),
    getAllTagSlugs(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/tags/`, changeFrequency: "weekly", priority: 0.6 },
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

  const storyPages: MetadataRoute.Sitemap = stories.flatMap((story) => [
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
  ]);

  return [...staticPages, ...bandPages, ...tagPages, ...storyPages];
}
