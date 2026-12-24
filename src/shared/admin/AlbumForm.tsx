"use client";

import { useRef, useState, type FormEvent } from "react";
import type { AdminAlbum, BandOption } from "@/db/queries";
import { parseYouTubeSource } from "@/lib/youtube";

const MAX_ROWS = 10;
const MAX_COVERS = 8;
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_CONTEXT = 20_000;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

type Row = {
  key: string;
  id: number | null;
  name: string;
  year: string;
  url: string;
  context: string;
  sources: string;
  coverUrl: string | null;
  previewUrl: string | null;
};

type Source = { label: string; url: string };

function toRow(album: AdminAlbum): Row {
  return {
    key: `existing-${album.id}`,
    id: album.id,
    name: album.name,
    year: album.releaseDate.slice(0, 4),
    url: album.url,
    context: album.context,
    sources: (album.sources ?? []).map((source) => `${source.label} | ${source.url}`).join("\n"),
    coverUrl: album.coverUrl,
    previewUrl: null,
  };
}

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Una fuente por línea: `Label | https://…`. */
function parseSourceLines(value: string): { sources: Source[]; error: string | null } {
  const lines = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length > 6) {
    return { sources: [], error: "At most 6 sources per album." };
  }

  const sources: Source[] = [];
  for (const line of lines) {
    const separator = line.indexOf("|");
    const label = separator === -1 ? "" : line.slice(0, separator).trim();
    const url = separator === -1 ? "" : line.slice(separator + 1).trim();

    if (!label || !url) {
      return { sources: [], error: "Each source must use: Label | https://example.com" };
    }
    if (label.length > 120 || url.length > 500) {
      return { sources: [], error: "Each source label must be 120 characters or fewer and the URL 500 or fewer." };
    }
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:") throw new Error("not https");
    } catch {
      return { sources: [], error: "Each source URL must be a valid https URL." };
    }

    sources.push({ label, url });
  }

  return { sources, error: null };
}

function validYouTubeSource(url: string): boolean {
  return parseYouTubeSource(url) !== null;
}

export function AlbumForm({
  bands,
  band,
  albums,
}: {
  bands: BandOption[];
  band?: BandOption;
  albums: AdminAlbum[];
}) {
  const [rows, setRows] = useState<Row[]>(() => albums.map(toRow));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const nextKey = useRef(0);

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addAlbum() {
    if (rows.length >= MAX_ROWS) return;
    nextKey.current += 1;
    setRows((current) => [
      ...current,
      {
        key: `new-${nextKey.current}`,
        id: null,
        name: "",
        year: "",
        url: "",
        context: "",
        sources: "",
        coverUrl: null,
        previewUrl: null,
      },
    ]);
  }

  function removeAlbum(key: string) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  function onCoverChange(key: string, file: File | null) {
    setError(null);
    if (!file) {
      updateRow(key, { previewUrl: null });
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Cover must be a JPEG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Each cover must be 2 MiB or smaller.");
      return;
    }
    updateRow(key, { previewUrl: URL.createObjectURL(file) });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!band) return;
    setError(null);

    const formData = new FormData(event.currentTarget);
    formData.set("bandId", String(band.id));
    formData.set("albumCount", String(rows.length));

    if (rows.length === 0) {
      setError("Add at least one album.");
      return;
    }

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (row.name.trim() === "") {
        setError("Album name is required.");
        return;
      }
      if (!/^\d{4}$/.test(row.year)) {
        setError("Year must be a 4-digit number.");
        return;
      }
      if (row.id === null && !validYouTubeSource(row.url)) {
        setError("Enter a valid YouTube video or playlist URL for the new album.");
        return;
      }
      const parsedSources = parseSourceLines(row.sources);
      if (parsedSources.error) {
        setError(`${row.name || `Album ${index + 1}`}: ${parsedSources.error}`);
        return;
      }
      formData.set(
        `album_${index}_sources`,
        parsedSources.sources.length > 0 ? JSON.stringify(parsedSources.sources) : "",
      );
      const cover = formData.get(`album_${index}_cover`);
      if (row.id === null && (!(cover instanceof File) || cover.size === 0)) {
        setError("A cover is required for a new album.");
        return;
      }
    }

    let coverCount = 0;
    for (const value of formData.values()) {
      if (value instanceof File && value.size > 0) coverCount += 1;
    }
    if (coverCount > MAX_COVERS) {
      setError(`At most ${MAX_COVERS} new or replaced covers per save.`);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/albums/", {
        method: "POST",
        body: formData,
        headers: { "X-Admin-Request": "1" },
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        saved?: unknown[];
      };

      if (!response.ok) {
        setError(body.error ?? "Could not save the albums.");
        return;
      }

      window.location.assign(
        `/admin/albums/?band=${encodeURIComponent(band.slug)}&saved=${body.saved?.length ?? 0}`,
      );
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <form method="get" action="/admin/albums/" className="flex flex-wrap items-end gap-3">
        <label htmlFor="band-select" className="text-sm font-semibold">
          Band
        </label>
        <select
          id="band-select"
          name="band"
          defaultValue={band?.slug ?? ""}
          className="rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm"
        >
          <option value="">Select a band</option>
          {bands.map((option) => (
            <option key={option.id} value={option.slug}>
              {option.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700"
        >
          Load
        </button>
      </form>

      {band && (
        <form onSubmit={onSubmit} className="mt-6 space-y-6">
          <p className="text-lg font-bold">{band.name}</p>

          {rows.map((row, index) => {
            const preview = row.previewUrl ?? row.coverUrl;
            return (
              <fieldset
                key={row.key}
                className="space-y-3 rounded-lg border border-neutral-300 bg-white p-4"
              >
                <legend className="px-1 text-sm font-semibold">
                  {row.id === null ? "New album" : row.name || "Album"}
                </legend>

                {row.id !== null && (
                  <input type="hidden" name={`album_${index}_id`} value={row.id} />
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`album-${index}-name`} className="text-sm font-semibold">
                      Name
                    </label>
                    <input
                      id={`album-${index}-name`}
                      name={`album_${index}_name`}
                      type="text"
                      required
                      maxLength={255}
                      value={row.name}
                      onChange={(event) => updateRow(row.key, { name: event.target.value })}
                      className="mt-1 w-full rounded-md border border-neutral-400 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor={`album-${index}-year`} className="text-sm font-semibold">
                      Year
                    </label>
                    <input
                      id={`album-${index}-year`}
                      name={`album_${index}_year`}
                      type="number"
                      required
                      min={1900}
                      max={new Date().getFullYear() + 1}
                      value={row.year}
                      onChange={(event) => updateRow(row.key, { year: event.target.value })}
                      className="mt-1 w-full rounded-md border border-neutral-400 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                  <div>
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview}
                        alt={`${row.name || "Album"} cover`}
                        className="h-40 w-40 rounded-md bg-neutral-800 object-contain"
                      />
                    ) : (
                      <div className="flex h-40 w-40 items-center justify-center rounded-md bg-neutral-800 px-2 text-center text-xs font-semibold text-neutral-300">
                        {row.name || "No cover yet"}
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor={`album-${index}-cover`} className="text-sm font-semibold">
                      Cover {row.id === null ? "(required)" : "(optional)"}
                    </label>
                    <input
                      id={`album-${index}-cover`}
                      name={`album_${index}_cover`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      required={row.id === null}
                      onChange={(event) =>
                        onCoverChange(row.key, event.target.files?.[0] ?? null)
                      }
                      className="mt-1 block w-full text-sm"
                    />
                    <p className="mt-1 text-xs text-neutral-600">
                      JPEG, PNG, WebP or AVIF. Max 2 MiB.
                    </p>
                  </div>
                </div>

                <div>
                  <label htmlFor={`album-${index}-url`} className="text-sm font-semibold">
                    YouTube URL (video or playlist)
                  </label>
                  <input
                    id={`album-${index}-url`}
                    name={`album_${index}_url`}
                    type="text"
                    required={row.id === null}
                    value={row.url}
                    onChange={(event) => updateRow(row.key, { url: event.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-400 px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-neutral-600">
                    Single video or playlist URL. Playlists are normalized to
                    https://www.youtube.com/playlist?list=…
                  </p>
                </div>

                <div>
                  <label htmlFor={`album-${index}-context`} className="text-sm font-semibold">
                    Context (optional)
                  </label>
                  <textarea
                    id={`album-${index}-context`}
                    name={`album_${index}_context`}
                    maxLength={MAX_CONTEXT}
                    rows={4}
                    value={row.context}
                    onChange={(event) => updateRow(row.key, { context: event.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-400 px-3 py-2 text-sm"
                  />
                  {wordCount(row.context) < 150 && (
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      {row.context.trim() === ""
                        ? "No context yet. The editorial target is 150–400 words."
                        : `Context has ${wordCount(row.context)} words. The editorial target is 150–400.`}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor={`album-${index}-sources`} className="text-sm font-semibold">
                    Sources (optional)
                  </label>
                  <textarea
                    id={`album-${index}-sources`}
                    name={`album_${index}_sources`}
                    rows={3}
                    value={row.sources}
                    onChange={(event) => updateRow(row.key, { sources: event.target.value })}
                    placeholder={"Album liner notes | https://example.com/source\nOfficial chart archive | https://example.com/chart"}
                    className="mt-1 w-full rounded-md border border-neutral-400 px-3 py-2 font-mono text-xs"
                  />
                  <p className="mt-1 text-xs text-neutral-600">
                    One source per line: <code>Label | https://…</code>. Maximum 6.
                  </p>
                  {row.sources.trim() === "" && (
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      No sources yet. Add at least one primary source when available.
                    </p>
                  )}
                </div>

                {row.id === null && (
                  <button
                    type="button"
                    onClick={() => removeAlbum(row.key)}
                    className="text-sm font-semibold text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </fieldset>
            );
          })}

          {error && (
            <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={addAlbum}
              disabled={rows.length >= MAX_ROWS}
              className="rounded-md border border-neutral-900 px-4 py-2 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40"
            >
              Add album
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save albums"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
