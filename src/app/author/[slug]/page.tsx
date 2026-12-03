import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRecentStories } from "@/db/queries";
import {
  AUTHOR,
  AUTHOR_PATH,
  authorInitials,
  buildPersonJsonLd,
  buildProfilePageJsonLd,
} from "@/lib/author";
import { SITE_URL } from "@/lib/analytics";
import { jsonLdString } from "@/lib/json-ld";
import { truncate } from "@/lib/story-seo";
import { SOCIAL_LINKS } from "@/lib/site";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";
import { StoryCard } from "@/shared/ui/StoryCard";

type Params = { slug: string };

const description = truncate(AUTHOR.bio, 160);

export function generateStaticParams(): Params[] {
  return [{ slug: AUTHOR.slug }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (slug !== AUTHOR.slug) {
    return { title: "Author not found", robots: { index: false, follow: false } };
  }

  const title = `${AUTHOR.name} — ${AUTHOR.role}`;

  return {
    title,
    description,
    alternates: { canonical: AUTHOR_PATH },
    openGraph: {
      title,
      description,
      url: AUTHOR_PATH,
      siteName: "Stories Behind Songs",
      type: "profile",
    },
  };
}

export default async function AuthorPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (slug !== AUTHOR.slug) notFound();

  const stories = await getRecentStories(12);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: AUTHOR.name,
        item: `${SITE_URL}${AUTHOR_PATH}`,
      },
    ],
  };
  const jsonLd = [breadcrumb, buildPersonJsonLd(), buildProfilePageJsonLd()];

  return (
    <main className="bg-background">
      {jsonLd.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
        />
      ))}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <Breadcrumb variant="dark" items={[{ label: "Home", href: "/" }, { label: AUTHOR.name }]} />

        <section className="mt-6 rounded-lg bg-white p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <span
              aria-hidden="true"
              translate="no"
              className="notranslate flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#0a2b4e] font-heading text-3xl font-bold text-white"
            >
              {authorInitials(AUTHOR.name)}
            </span>
            <div>
              <h1
                translate="no"
                className="notranslate font-heading text-3xl font-bold text-title sm:text-4xl"
              >
                {AUTHOR.name}
              </h1>
              <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-muted">
                {AUTHOR.role}
              </p>
              <p className="mt-3 max-w-2xl leading-relaxed text-neutral-800">{AUTHOR.bio}</p>
            </div>
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted">
            Follow Stories Behind Songs
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {SOCIAL_LINKS.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-700 underline-offset-4 hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-heading text-2xl font-bold text-title">
            Latest stories by {AUTHOR.name}
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {stories.map((story) => (
              <li key={story.id}>
                <StoryCard story={story} />
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm">
            <Link href="/" className="text-muted underline-offset-4 hover:underline">
              Browse all song stories
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
