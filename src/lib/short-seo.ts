import type { Metadata } from "next";
import type { StoryDetail } from "@/db/queries";
import { hasCompleteShort } from "@/lib/shorts";
import { SITE_URL } from "@/lib/story-seo";

/** Campos de `stories` que abren una página de short. */
export type ShortStory = StoryDetail & {
  shortId: string;
  shortTitle: string;
  shortDescription: string;
  shortPublishedAt: Date;
  shortDurationSeconds: number;
};

/**
 * Una historia abre `/videoclip/` solo si los cinco campos están completos.
 * Un `short_id` legacy sin metadata sigue redirigiendo a `/videos/`.
 */
export function isShortEligible(story: StoryDetail): story is ShortStory {
  return hasCompleteShort(story);
}

export function shortPath(story: Pick<StoryDetail, "slug" | "band">): string {
  return `/videoclip/${story.band.slug}/${story.slug}/`;
}

/** Meta description del short: nunca pasa de 160 caracteres, con elipsis incluida. */
function metaDescription(text: string): string {
  if (text.length <= 160) return text;
  const cut = text.slice(0, 159).replace(/\s+\S*$/, "").trimEnd();
  return `${cut}…`;
}

const thumbnailUrl = (shortId: string) => `https://i.ytimg.com/vi/${shortId}/hqdefault.jpg`;
const embedUrl = (shortId: string) => `https://www.youtube.com/embed/${shortId}`;

/** `59` → `PT59S`, `65` → `PT1M5S`, `60` → `PT1M`. Duración ISO 8601. */
export function isoDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes === 0) return `PT${rest}S`;
  return rest === 0 ? `PT${minutes}M` : `PT${minutes}M${rest}S`;
}

export function buildShortMetadata(story: ShortStory): Metadata {
  const title = story.shortTitle;
  const description = metaDescription(story.shortDescription);
  const path = shortPath(story);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Stories Behind Songs",
      type: "video.other",
      videos: [{ url: embedUrl(story.shortId) }],
      images: [{ url: story.coverPath, alt: story.title }],
    },
  };
}

export function buildShortBreadcrumbJsonLd(story: ShortStory) {
  const items = [
    { name: "Home", url: `${SITE_URL}/` },
    { name: story.band.name, url: `${SITE_URL}/bands/${story.band.slug}/` },
    { name: `${story.title} (Short)`, url: `${SITE_URL}${shortPath(story)}` },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * `VideoObject` del short (SPEC 24): miniatura `hqdefault` siempre, sin
 * `contentUrl` porque el archivo vive solo en YouTube.
 */
export function buildShortVideoObjectJsonLd(story: ShortStory) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: story.shortTitle,
    description: story.shortDescription,
    thumbnailUrl: thumbnailUrl(story.shortId),
    uploadDate: story.shortPublishedAt.toISOString(),
    duration: isoDuration(story.shortDurationSeconds),
    embedUrl: embedUrl(story.shortId),
  };
}
