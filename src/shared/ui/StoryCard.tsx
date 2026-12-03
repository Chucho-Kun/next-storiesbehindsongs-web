import Image from "next/image";
import Link from "next/link";
import type { StoryCard as StoryCardData } from "@/db/queries";

export function StoryCard({ story }: { story: StoryCardData }) {
  return (
    <Link
      href={`/read/${story.band.slug}/${story.slug}/`}
      className="block rounded-lg bg-white p-1.5"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
        <Image
          src={story.coverPath}
          alt={story.title}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          translate="no"
          className="notranslate object-cover"
        />
        <span className="absolute right-0 top-0 flex h-10 w-12 items-center justify-center rounded-bl-lg bg-white">
          <Image
            src={story.band.logoPath}
            alt={story.band.name}
            width={48}
            height={40}
            sizes="48px"
            translate="no"
            className="notranslate h-full w-full object-contain rounded-bl-lg"
          />
        </span>
      </div>
      <div className="pt-2">
        <h3
          translate="no"
          className="notranslate font-heading text-base font-bold leading-snug text-title"
        >
          {story.title}
        </h3>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p translate="no" className="notranslate text-[13px] italic text-neutral-500">
            {story.album}
          </p>
          <span className="flex shrink-0 items-center gap-1 text-[12px] text-neutral-500">
            {story.views}
            <img src="/brand/eye.svg" alt="" className="h-[15px] w-[15px]" />
          </span>
        </div>
        {story.subtitle && (
          <p className="mt-2 line-clamp-4 text-[13px] leading-snug text-neutral-700">
            {story.subtitle}
          </p>
        )}
      </div>
    </Link>
  );
}
