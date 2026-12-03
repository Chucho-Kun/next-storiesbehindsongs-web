import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Who writes Stories Behind Songs, how the stories are researched, and how to propose a song or send a correction.",
  alternates: { canonical: "/about/" },
};

const linkClass = "text-title underline underline-offset-2 hover:brightness-110";

export default function AboutPage() {
  return (
    <main className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <article className="rounded-lg bg-white p-6 text-neutral-800 sm:p-8">
          <h1 className="font-heading text-3xl font-bold text-title sm:text-4xl">About Us</h1>

          <p className="mt-6 leading-relaxed">
            Stories Behind Songs is a platform that collects and publishes stories, videos and
            lyrics about popular songs in the form of articles. It has been online since April
            2024.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">How we research</h2>
          <p className="mt-3 leading-relaxed">
            We consult different sources, articles, reports and forums, compare the information
            and write a representative text about each song. When a fact is disputed, we say so or
            leave it out. Sources are cited in the article whenever possible, and every correction
            is reviewed.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">What you will find</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            <li>The story behind a song: who wrote it, when, and what inspired it.</li>
            <li>The lyrics, when we can publish them.</li>
            <li>The official video and the album page.</li>
            <li>Tags that group songs by theme, era or type of story.</li>
          </ul>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">Languages</h2>
          <p className="mt-3 leading-relaxed">
            The site is published in English. The floating translator lets you read it in other
            languages; it is a reading aid, not a separate indexed version. If you want a language
            added, write to us.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">
            Free, supported by advertising
          </h2>
          <p className="mt-3 leading-relaxed">
            All content is free. The site is funded by advertising and by the videos embedded in
            the articles.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">Who is behind it</h2>
          <p className="mt-3 leading-relaxed">
            Stories Behind Songs is founded and edited by{" "}
            <Link href="/author/jesus-peralta/" className={linkClass}>
              Jesus Peralta
            </Link>
            . His profile, biography and the stories he signs are on the author page.
          </p>

          <h2 className="mt-8 font-heading text-xl font-bold text-title">
            Propose a song or band
          </h2>
          <p className="mt-3 leading-relaxed">
            If you want us to cover a song or a band, send us the name and, if you have one, a
            source. You can{" "}
            <a href="mailto:gameroapp@gmail.com" className={linkClass}>
              email us
            </a>{" "}
            or{" "}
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
            If you spot an error, email us the URL and the correction. We review every message.
          </p>
        </article>
      </div>
    </main>
  );
}
