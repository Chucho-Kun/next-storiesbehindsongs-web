import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBandsIndex } from "@/db/queries";
import {
  buildBandsIndexBreadcrumbJsonLd,
  buildBandsIndexJsonLd,
  buildBandsIndexMetadata,
} from "@/lib/index-seo";
import { jsonLdString } from "@/lib/story-seo";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const bands = await getBandsIndex();
  return buildBandsIndexMetadata(bands.length);
}

export default async function BandsIndexPage() {
  const bands = await getBandsIndex();
  const jsonLd = [buildBandsIndexBreadcrumbJsonLd(), buildBandsIndexJsonLd(bands)];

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
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Bands" }]} />
        <h1 className="mb-2 mt-6 text-3xl font-bold text-title sm:text-4xl">All Bands</h1>
        <p className="text-sm text-muted">
          {bands.length} bands with song stories, albums and verified facts.
        </p>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bands.map((band) => {
            const country = band.location.split(",").pop()?.trim() ?? "";

            return (
              <li key={band.slug}>
                <Link
                  href={`/bands/${band.slug}/`}
                  className="flex h-full items-start gap-4 rounded-lg bg-white p-4 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
                >
                  <span className="flex h-[88px] w-[104px] shrink-0 items-center justify-center overflow-hidden rounded-md border-2 border-[#efefef] bg-white">
                    <Image
                      src={band.logoPath}
                      alt={`${band.name} logo`}
                      width={104}
                      height={88}
                      sizes="104px"
                      translate="no"
                      className="notranslate h-full w-full object-cover"
                    />
                  </span>

                  <span className="min-w-0">
                    <span
                      translate="no"
                      className="notranslate block font-heading text-lg font-bold leading-snug text-title"
                    >
                      {band.name}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600">
                      {band.location && (
                        <span className="flex items-center gap-1.5">
                          {band.countryCode && (
                            <Image
                              src={`/flags/${band.countryCode}.svg`}
                              alt={country}
                              width={22}
                              height={15}
                              unoptimized
                              className="h-[15px] w-[22px] rounded-sm object-cover"
                            />
                          )}
                          <span>{band.location}</span>
                        </span>
                      )}
                      {band.founded && <span>Founded {band.founded}</span>}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      {band.genre && (
                        <span className="rounded bg-neutral-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                          {band.genre}
                        </span>
                      )}
                      <span className="text-[13px] font-semibold text-neutral-700">
                        {band.storyCount === 1 ? "1 story" : `${band.storyCount} stories`}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
