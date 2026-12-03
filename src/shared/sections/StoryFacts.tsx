import type { StoryFactSheet } from "@/lib/story-facts";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function formatDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export function StoryFacts({ factSheet }: { factSheet: StoryFactSheet | null }) {
  if (!factSheet) return null;

  const rows = [
    { label: "Songwriters", value: factSheet.songwriters.join(", ") },
    { label: "Producers", value: factSheet.producers?.join(", ") },
    { label: "Released", value: formatDate(factSheet.releaseDate) },
    { label: "Label", value: factSheet.label },
    { label: "Chart peak", value: factSheet.chartPeak },
    { label: "Recorded", value: factSheet.recordedAt },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  if (rows.length === 0) return null;

  return (
    <section className="bg-white p-4 sm:p-6">
      <h2 className="font-heading text-xl font-bold text-neutral-900">Quick facts</h2>
      <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="border-b border-neutral-200 pb-2">
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {row.label}
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-neutral-800">{row.value}</dd>
          </div>
        ))}
      </dl>

      {factSheet.sources.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Sources
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {factSheet.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-title underline underline-offset-2 hover:brightness-110"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
