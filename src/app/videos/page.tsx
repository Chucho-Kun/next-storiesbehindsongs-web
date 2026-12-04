import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getVideoIndex } from "@/db/queries";
import {
  buildVideosIndexBreadcrumbJsonLd,
  buildVideosIndexJsonLd,
  buildVideosIndexMetadata,
} from "@/lib/index-seo";
import { jsonLdString } from "@/lib/story-seo";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const videos = await getVideoIndex();
  return buildVideosIndexMetadata(videos.length);
}

export default async function VideosIndexPage() {
  const videos = await getVideoIndex();

  const groups = new Map<
    string,
    { band: (typeof videos)[number]["band"]; items: typeof videos }
  >();
  for (const video of videos) {
    const group = groups.get(video.band.slug);
    if (group) {
      group.items.push(video);
    } else {
      groups.set(video.band.slug, { band: video.band, items: [video] });
    }
  }

  const jsonLd = [buildVideosIndexBreadcrumbJsonLd(), buildVideosIndexJsonLd(videos)];

  return (
    <div className="bg-background">
      {jsonLd.map((entry) => (
        <script
          key={entry["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(entry) }}
        />
      ))}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Videos" }]} />
        <h1 className="mb-2 mt-6 text-3xl font-bold text-title sm:text-4xl">All Music Videos</h1>
        <p className="text-sm text-muted">
          {videos.length} music videos, grouped by band and linked to the story behind each song.
        </p>

        <div className="mt-8 space-y-10">
          {[...groups.values()].map(({ band, items }) => (
            <section key={band.slug} aria-labelledby={`videos-${band.slug}`}>
              <div className="flex items-center gap-3 border-t-2 border-title pt-3">
                <Image
                  src={band.logoPath}
                  alt={`${band.name} logo`}
                  width={72}
                  height={48}
                  sizes="72px"
                  translate="no"
                  className="notranslate h-10 w-auto object-contain"
                />
                <h2 id={`videos-${band.slug}`} className="min-w-0">
                  <Link
                    href={`/bands/${band.slug}/`}
                    translate="no"
                    className="notranslate text-xl font-bold text-title hover:underline"
                  >
                    {band.name}
                  </Link>
                </h2>
                <span className="ml-auto shrink-0 text-[13px] text-neutral-500">
                  {items.length === 1 ? "1 video" : `${items.length} videos`}
                </span>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
                {items.map((video) => (
                  <li key={`${video.band.slug}-${video.slug}`} className="min-w-0">
                    <Link
                      href={`/videos/${video.band.slug}/${video.slug}/`}
                      className="flex items-baseline justify-between gap-3 border-b border-neutral-200 py-2 text-neutral-800 hover:text-title hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
                    >
                      <span
                        translate="no"
                        className="notranslate min-w-0 break-words font-semibold"
                      >
                        {video.title}
                      </span>
                      <span
                        translate="no"
                        className="notranslate shrink-0 text-[12px] italic text-neutral-500"
                      >
                        {video.album}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
