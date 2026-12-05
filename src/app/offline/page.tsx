import type { Metadata } from "next";
import { OfflineRetry } from "@/shared/pwa/OfflineRetry";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Offline",
  description: "This page is not available without a connection.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function OfflinePage() {
  return (
    <main className="bg-[#efefef] text-neutral-900">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-6 py-20 text-center sm:px-8">
        <p className="font-heading text-sm font-bold uppercase tracking-[0.2em] text-title">
          No connection
        </p>
        <h1 className="mt-4 font-heading text-4xl font-bold text-title">
          You&apos;re offline
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-700">
          This page isn&apos;t available without a connection. Pages you already
          visited are still available.
        </p>
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
          <OfflineRetry />
          {/* Full navigation: the home HTML is cached, its RSC payload may not be. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title"
          >
            Go to home
          </a>
        </div>
      </div>
    </main>
  );
}
