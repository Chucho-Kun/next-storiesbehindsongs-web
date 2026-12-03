import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeAlbumText,
  pickBestAlbumMatch,
  scoreAlbumCandidate,
  type AlbumCandidate,
} from "./album-match";

const target = { name: "Nevermind", bandName: "Nirvana", year: 1991 };

function candidate(patch: Partial<AlbumCandidate> = {}): AlbumCandidate {
  return {
    id: "exact",
    name: "Nevermind",
    albumType: "album",
    releaseDate: "1991-09-24",
    artists: [{ name: "Nirvana" }],
    images: [{ url: "https://i.scdn.co/image/x", width: 640, height: 640 }],
    ...patch,
  };
}

test("normaliza mayúsculas, tildes, espacios y puntuación", () => {
  assert.equal(normalizeAlbumText("G N' R Lies"), "gnrlies");
  assert.equal(normalizeAlbumText("GNR Lies"), "gnrlies");
  assert.equal(normalizeAlbumText("  A Night At The Opera!  "), "anightattheopera");
  assert.equal(normalizeAlbumText("Björk"), "bjork");
});

test("puntúa exacto por encima de deluxe", () => {
  const exact = candidate();
  const deluxe = candidate({ id: "deluxe", name: "Nevermind (Deluxe Edition)" });

  assert.equal(scoreAlbumCandidate(target, exact), 105);
  assert.equal(scoreAlbumCandidate(target, deluxe), 87);
  assert.equal(pickBestAlbumMatch(target, [deluxe, exact])?.candidate.id, "exact");
});

test("rechaza artista distinto, karaoke, tribute, instrumental, cover, live y remix", () => {
  assert.equal(scoreAlbumCandidate(target, candidate({ artists: [{ name: "Karaoke Hits" }] })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Karaoke Version)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Tribute)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Instrumental)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Cover)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Live)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Remix)" })), 0);
});

test("el año exacto suma y el año lejano no elimina un match de título", () => {
  assert.equal(scoreAlbumCandidate(target, candidate({ releaseDate: "1992-01-01" })), 100);
  assert.equal(scoreAlbumCandidate(target, candidate({ releaseDate: "1995-01-01" })), 95);
});

test("resta por palabras de edición sin bajar de cero", () => {
  assert.equal(
    scoreAlbumCandidate(target, candidate({ name: "Nevermind (Remastered)" })),
    87,
  );
  assert.equal(
    scoreAlbumCandidate(
      target,
      candidate({ name: "Nevermind Remastered Deluxe Edition", albumType: "single" }),
    ),
    42,
  );
});

test("un single no llega al umbral y un título sin coincidencia devuelve null", () => {
  assert.equal(scoreAlbumCandidate(target, candidate({ albumType: "single" })), 60);
  assert.equal(pickBestAlbumMatch(target, [candidate({ albumType: "single" })]), null);
  assert.equal(pickBestAlbumMatch(target, [candidate({ name: "Something Else" })]), null);
  assert.equal(pickBestAlbumMatch(target, []), null);
});

test("desempata por año más cercano al target", () => {
  // 90 puntos cada uno: "Nevermind Bonus" acierta el año; el compilatorio de
  // 1992 queda a un año de distancia.
  const sameYear = candidate({ id: "same-year", name: "Nevermind Bonus" });
  const nextYear = candidate({
    id: "next-year",
    releaseDate: "1992-01-01",
    albumType: "compilation",
  });

  assert.equal(scoreAlbumCandidate(target, sameYear), 90);
  assert.equal(scoreAlbumCandidate(target, nextYear), 90);
  assert.equal(pickBestAlbumMatch(target, [nextYear, sameYear])?.candidate.id, "same-year");
});

test("desempata por fecha de lanzamiento más antigua", () => {
  const early = candidate({ id: "early", releaseDate: "1991-01-01" });
  const late = candidate({ id: "late", releaseDate: "1991-09-24" });

  assert.equal(pickBestAlbumMatch(target, [late, early])?.candidate.id, "early");
});

test("un empate sin desempate posible devuelve null", () => {
  assert.equal(
    pickBestAlbumMatch(target, [
      candidate({ id: "a" }),
      candidate({ id: "b" }),
      candidate({ id: "c" }),
    ]),
    null,
  );
});

test("un margen menor a 10 puntos es ambiguo", () => {
  const exact = candidate({ id: "exact" });
  const oneYearOff = candidate({ id: "one-year-off", releaseDate: "1992-01-01" });

  assert.equal(scoreAlbumCandidate(target, exact), 105);
  assert.equal(scoreAlbumCandidate(target, oneYearOff), 100);
  assert.equal(pickBestAlbumMatch(target, [exact, oneYearOff]), null);
});

test("un margen corto entre ediciones del mismo título no es ambiguo", () => {
  const opera = { name: "A Night At The Opera", bandName: "Queen", year: 1975 };
  const base = candidate({
    id: "base",
    name: "A Night At The Opera",
    releaseDate: "2005-11-22",
    artists: [{ name: "Queen" }],
  });
  const deluxe = candidate({
    id: "deluxe",
    name: "A Night At The Opera (Deluxe Edition)",
    releaseDate: "1975-11-21",
    artists: [{ name: "Queen" }],
  });
  assert.equal(scoreAlbumCandidate(opera, base), 95);
  assert.equal(scoreAlbumCandidate(opera, deluxe), 87);
  assert.equal(pickBestAlbumMatch(opera, [deluxe, base])?.candidate.id, "base");
});

test("tolera diferencias de puntuación en G N' R Lies", () => {
  const gnr = { name: "GNR Lies", bandName: "Guns N' Roses", year: 1988 };
  const deezer = candidate({
    id: "gnr",
    name: "G N' R Lies",
    releaseDate: "1988-11-29",
    artists: [{ name: "Guns N' Roses" }],
  });
  assert.equal(pickBestAlbumMatch(gnr, [deezer])?.candidate.id, "gnr");
});

test("trata mix como palabra de edición", () => {
  const letItBe = { name: "Let It Be", bandName: "The Beatles", year: 1970 };
  assert.equal(
    scoreAlbumCandidate(
      letItBe,
      candidate({
        name: "Let It Be (2021 Mix)",
        releaseDate: "2021-10-15",
        artists: [{ name: "The Beatles" }],
      }),
    ),
    77,
  );
});

test("desempata por menos palabras de edición y título más corto", () => {
  const remastered = candidate({ id: "remastered", name: "Nevermind (Remastered)" });
  const deluxe = candidate({ id: "deluxe", name: "Nevermind (Deluxe Edition)" });
  assert.equal(pickBestAlbumMatch(target, [deluxe, remastered])?.candidate.id, "remastered");

  const graffiti = { name: "Physical Graffiti", bandName: "Led Zeppelin", year: 1975 };
  const plain = candidate({
    id: "plain",
    name: "Physical Graffiti (Remaster)",
    releaseDate: "1975-02-24",
    artists: [{ name: "Led Zeppelin" }],
  });
  const dated = candidate({
    id: "dated",
    name: "Physical Graffiti (1994 Remaster)",
    releaseDate: "1975-02-24",
    artists: [{ name: "Led Zeppelin" }],
  });
  assert.equal(pickBestAlbumMatch(graffiti, [dated, plain])?.candidate.id, "plain");
});
