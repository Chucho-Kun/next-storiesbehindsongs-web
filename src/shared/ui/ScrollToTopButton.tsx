"use client";

import { trackEvent } from "@/lib/analytics";

export function ScrollToTopButton() {
  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    trackEvent("scroll_to_top_click", { location: "scroll_to_top" });
  }

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={scrollToTop}
      className="fixed bottom-[72px] right-4 z-40 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#C23434] text-white shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 304.5 304.3"
        fill="currentColor"
        className="h-full w-full"
      >
        <path d="M76.5,205c-11.7-0.5-20.9-6-25.7-17.5c-4.5-10.8-2.9-21.2,5.1-29.9c8.9-9.5,19-17.8,28.6-26.7 c15.8-14.6,31.7-29,47.5-43.6c10.1-9.3,22.4-11.1,34.3-5c2.3,1.2,4.3,2.8,6.2,4.6c24.2,22.1,48.3,44.2,72.5,66.3 c10.7,9.8,13,23.1,6.4,35.7c-7.5,14.3-28,19.1-40.9,9.3c-9.9-7.5-18.5-16.6-27.8-24.9c-9.6-8.6-19-17.3-28.4-26 c-1.3-1.2-2-1.3-3.3-0.1c-17.3,16-34.7,31.9-52.1,47.9c-4.8,4.4-10,8.1-16.6,9.3C80.5,204.9,78.9,204.7,76.5,205z" />
      </svg>
    </button>
  );
}
