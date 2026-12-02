import Image from "next/image";
import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-black text-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-6 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-10">
        <Link
          href="/"
          className="shrink-0 self-start sm:self-auto"
          aria-label="Stories Behind Songs — home"
        >
          <Image src="/brand/logo.svg" alt="Stories Behind Songs" width={48} height={48} priority />
        </Link>

        <form action="/search" method="GET" role="search" className="w-full sm:max-w-[500px]">
          <div className="flex h-11 w-full items-center gap-2 rounded-[10px] bg-white pl-4 pr-2">
            <input
              type="search"
              name="q"
              placeholder="Search for an album, lyrics or word related to a song"
              aria-label="Search for an album, lyrics or word related to a song"
              className="h-full w-full min-w-0 bg-transparent text-[13px] text-neutral-900 placeholder:uppercase placeholder:italic placeholder:text-neutral-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-black hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16.5 16.5 4 4" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </header>
  );
}
