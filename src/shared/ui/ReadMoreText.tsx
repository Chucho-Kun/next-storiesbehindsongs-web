"use client";

import { useId, useState } from "react";

/**
 * Texto largo con preview y botón de expansión. La fachada es la misma que
 * `LinkButton`/«View More» para no introducir un estilo nuevo en la página.
 */
export function ReadMoreText({
  paragraphs,
  preview = 2,
  moreLabel = "Read more",
  lessLabel = "Read less",
}: {
  paragraphs: string[];
  /** Párrafos visibles antes de expandir. */
  preview?: number;
  moreLabel?: string;
  lessLabel?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  if (paragraphs.length === 0) return null;

  const hasMore = paragraphs.length > preview;
  const visible = expanded ? paragraphs : paragraphs.slice(0, preview);

  return (
    <div className="leading-relaxed text-neutral-700">
      <div id={contentId} className="space-y-4">
        {visible.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {hasMore && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((current) => !current)}
          className="mt-4 bg-title px-6 py-2 text-sm font-bold uppercase tracking-wide text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {expanded ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  );
}
