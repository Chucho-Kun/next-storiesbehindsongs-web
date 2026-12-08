import Link from "next/link";
import { getPopularTags } from "@/db/queries";
import { TagPill } from "@/shared/ui/TagPill";

export async function PopularTags() {
  const tags = await getPopularTags(20, 0);

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      <h2 className="mb-4 text-2xl font-bold text-neutral-900">Popular Tags</h2>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <li key={tag.slug} className={index >= 6 ? "hidden sm:block" : undefined}>
            <TagPill tag={tag} variant="light" />
          </li>
        ))}
      </ul>
      <Link href="/tags/" className="mt-4 inline-block text-sm text-muted hover:text-title">
        View all tags →
      </Link>
    </section>
  );
}
