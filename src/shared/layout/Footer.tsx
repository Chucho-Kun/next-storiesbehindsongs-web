import Link from "next/link";
import type { IconType } from "react-icons";
import { FaFacebookF, FaInstagram, FaLinkedin } from "react-icons/fa";
import { SiPinterest, SiQuora, SiReddit, SiTiktok, SiX, SiYoutube } from "react-icons/si";
import { SOCIAL_LINKS } from "@/lib/site";
import { PwaInstall } from "@/shared/pwa/PwaInstall";
import { PushAlerts } from "@/shared/pwa/PushAlerts";

const FOOTER_LINKS = [
  { label: "Bands", href: "/bands" },
  { label: "Videos", href: "/videos" },
  { label: "About us", href: "/about" },
  { label: "Notice of Privacy", href: "/notice-of-privacy" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_ICONS: Record<string, IconType> = {
  Facebook: FaFacebookF,
  Instagram: FaInstagram,
  YouTube: SiYoutube,
  X: SiX,
  Reddit: SiReddit,
  Quora: SiQuora,
  TikTok: SiTiktok,
  LinkedIn: FaLinkedin,
  Pinterest: SiPinterest,
};

// El orden y el reparto en dos filas viven en `SOCIAL_LINKS`.
const SOCIAL_ROWS = [SOCIAL_LINKS.slice(0, 4), SOCIAL_LINKS.slice(4)];

export function Footer() {
  return (
    <footer className="font-heading">
      <div className="bg-[#0a2b4e] px-4 pb-8 pt-8 text-white sm:px-8">
        <nav
          aria-label="Footer"
          className="flex flex-col items-center justify-center gap-3 text-[17px] font-bold italic sm:flex-row sm:gap-8 lg:gap-14"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-7 flex flex-col items-center gap-3">
          {SOCIAL_ROWS.map((row, index) => (
            <ul key={index} className="flex items-center justify-center gap-7">
              {row.map(({ label, href }) => {
                const Icon = SOCIAL_ICONS[label];
                if (!Icon) return null;

                return (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="block transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <Icon className="h-8 w-8" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[15px] font-bold italic">
          <PwaInstall />
          <PushAlerts />
        </div>
      </div>

      <div className="bg-black px-4 py-4 text-center text-[13px] italic leading-snug text-white">
        <p className="mx-auto max-w-3xl">
          storiesbehindsongs.com is a platform that publishes and stores information from different
          articles about popular songs, for the sole purpose of entertainment | 2026
        </p>
      </div>
    </footer>
  );
}
