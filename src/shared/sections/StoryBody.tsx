import { splitBodyForAds } from "@/lib/story-body-ads";
import { AdSlot } from "@/shared/analytics/AdSlot";

const SECTION_CLASS =
  "bg-white p-4 leading-relaxed text-neutral-800 sm:p-6 [&_a]:text-title [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:brightness-110 [&_em]:italic [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full [&_p]:mb-4 [&_p:last-child]:mb-0";

/**
 * `bodyHtml` is sanitized at seed time (scripts/normalize-content.ts), so it is
 * rendered as-is. When `adSlot` is present, the body is split by top-level
 * paragraphs and the in-article blocks are mounted between them (SPEC 29).
 */
export function StoryBody({ html, adSlot }: { html: string; adSlot?: string }) {
  if (!adSlot) {
    return (
      <section className={SECTION_CLASS} dangerouslySetInnerHTML={{ __html: html }} />
    );
  }

  const chunks = splitBodyForAds(html);

  return (
    <section className={SECTION_CLASS}>
      {chunks.map((chunk, index) =>
        chunk.kind === "html" ? (
          <div key={`html-${index}`} dangerouslySetInnerHTML={{ __html: chunk.html }} />
        ) : (
          <AdSlot
            key={chunk.key}
            slot={adSlot}
            format="fluid"
            layout="in-article"
            minHeight="250px"
            className="my-4"
          />
        ),
      )}
    </section>
  );
}
