import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedin } from "react-icons/fa";
import { SiPinterest, SiQuora, SiReddit, SiTiktok, SiX, SiYoutube } from "react-icons/si";

const FOOTER_LINKS = [
  { label: "About us", href: "/about" },
  { label: "Notice of Privacy", href: "/notice-of-privacy" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_ROWS = [
  [
    { label: "Facebook", href: "https://www.facebook.com/storiesinsongs", Icon: FaFacebookF },
    { label: "Instagram", href: "https://www.instagram.com/storiesbehindsongs", Icon: FaInstagram },
    { label: "YouTube", href: "https://www.youtube.com/@StoriesBehindTheSongs", Icon: SiYoutube },
    { label: "X", href: "https://x.com/SBehindTheSongs", Icon: SiX },
  ],
  [
    { label: "Reddit", href: "https://www.reddit.com/r/TheOriginOfTheSongs/", Icon: SiReddit },
    { label: "Quora", href: "https://storiesbehindthesongs.quora.com/", Icon: SiQuora },
    { label: "TikTok", href: "https://www.tiktok.com/@whatashowmexico", Icon: SiTiktok },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/stories-behind-songs-927a8b342/",
      Icon: FaLinkedin,
    },
    { label: "Pinterest", href: "https://mx.pinterest.com/StoriesBehindSongs/", Icon: SiPinterest },
  ],
];

export function Footer() {
  return (
    <footer className="font-heading">
      <div className="bg-[#0a2b4e] px-4 pb-8 pt-8 text-white sm:px-8">
        <nav
          aria-label="Footer"
          className="flex flex-col items-center justify-center gap-3 text-[17px] font-bold italic sm:flex-row sm:gap-32"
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
              {row.map(({ label, href, Icon }) => (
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
              ))}
            </ul>
          ))}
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
