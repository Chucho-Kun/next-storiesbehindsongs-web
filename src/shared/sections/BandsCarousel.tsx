import Image from "next/image";
import type { BandSummary } from "@/db/queries";
import { BandsCarouselTrack } from "@/shared/ui/BandsCarouselTrack";

export function BandsCarousel({ bands }: { bands: BandSummary[] }) {
  if (bands.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
        <Image src="/brand/section-mark.svg" alt="" width={30} height={30} aria-hidden="true" />
        Bands More Popular
      </h2>
      <div className="mt-4">
        <BandsCarouselTrack bands={bands} />
      </div>
    </section>
  );
}
