import type { Metadata } from "next";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Stories Behind Songs to propose a song or band, send a correction, or ask a question.",
  alternates: { canonical: "/contact/" },
};

const linkClass = "text-title underline underline-offset-2 hover:brightness-110";

export default function ContactPage() {
  return (
    <main className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <article className="rounded-lg bg-white p-6 text-neutral-800 sm:p-8">
          <h1 className="font-heading text-3xl font-bold text-title sm:text-4xl">Contact</h1>

          <p className="mt-6 leading-relaxed">
            For song or band proposals, corrections, or general questions, email{" "}
            <a href="mailto:gameroapp@gmail.com" className={linkClass}>
              gameroapp@gmail.com
            </a>
            . We read every message.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">
            Propose a song or band
          </h2>
          <p className="mt-3 leading-relaxed">
            Send the song, the artist and, if you have one, a source. You can also{" "}
            <a
              href="https://m.me/chucho.kun.3"
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              message us on Messenger
            </a>
            .
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">Corrections</h2>
          <p className="mt-3 leading-relaxed">
            Send the page URL and what should change. Every correction is reviewed against the
            cited sources.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">Who writes</h2>
          <p className="mt-3 leading-relaxed">
            The site is founded and edited by{" "}
            <Link href="/author/jesus-peralta/" className={linkClass}>
              Jesus Peralta
            </Link>
            . His profile and signed stories are on the author page.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">Follow the project</h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {SOCIAL_LINKS.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </main>
  );
}
