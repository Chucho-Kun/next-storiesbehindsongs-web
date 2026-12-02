import Image from "next/image";
import Link from "next/link";
import { getBands } from "@/db/queries";

export async function PopularBands() {
  const bands = await getBands(8, 0);

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
        <Image src="/brand/section-mark.svg" alt="" width={30} height={30} aria-hidden="true" />
        Bands More Popular
      </h2>
      <ul className="mt-4 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
        {bands.map((band) => (
          <li key={band.slug} className="shrink-0">
            <Link
              href={`/bands/${band.slug}/`}
              aria-label={`${band.name} stories`}
              className="relative block h-[100px] w-[120px] overflow-hidden rounded-lg border-2 border-[#efefef] bg-white transition-opacity hover:opacity-80"
            >
              <Image
                src={band.logoPath}
                alt={band.name}
                fill
                sizes="120px"
                translate="no"
                className="notranslate object-cover"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
