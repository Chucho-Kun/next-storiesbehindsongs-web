import type { Metadata } from "next";
import { getAlbumsForAdmin, getBandOptions } from "@/db/queries";
import { AlbumForm } from "@/shared/admin/AlbumForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Album admin",
  robots: { index: false, follow: false, noarchive: true },
};

type SearchParams = { band?: string; saved?: string };

export default async function AdminAlbumsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const bands = await getBandOptions();
  const band = params.band ? bands.find((option) => option.slug === params.band) : undefined;
  const albums = band ? await getAlbumsForAdmin(band.id) : [];

  const saved = Number(params.saved);
  const savedCount = Number.isInteger(saved) && saved > 0 ? saved : null;

  return (
    <main className="min-h-screen bg-[#efefef] px-4 py-8 text-neutral-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">Album admin</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Select a band to add or edit its albums. This page is not indexed.
        </p>

        {savedCount !== null && (
          <p
            role="status"
            className="mt-4 rounded-md border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800"
          >
            Saved {savedCount} albums.
          </p>
        )}

        <div className="mt-6">
          <AlbumForm bands={bands} band={band} albums={albums} />
        </div>
      </div>
    </main>
  );
}
