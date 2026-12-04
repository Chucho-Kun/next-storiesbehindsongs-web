/** `bodyHtml` is sanitized at seed time (scripts/normalize-content.ts), so it is rendered as-is. */
export function StoryBody({ html }: { html: string }) {
  return (
    <section
      className="bg-white p-4 leading-relaxed text-neutral-800 sm:p-6 [&_a]:text-title [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:brightness-110 [&_em]:italic [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full [&_p]:mb-4 [&_p:last-child]:mb-0"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
