import assert from "node:assert/strict";
import { test } from "node:test";
import { splitBodyForAds, type SplitBodyOptions } from "./story-body-ads";

function paragraphsBody(count: number): string {
  return Array.from({ length: count }, (_, index) => `<p>Paragraph ${index + 1}</p>`).join("");
}

function kinds(html: string, options?: SplitBodyOptions): string[] {
  return splitBodyForAds(html, options).map((chunk) => chunk.kind);
}

function htmlText(html: string): string {
  return splitBodyForAds(html)
    .filter((chunk) => chunk.kind === "html")
    .map((chunk) => (chunk.kind === "html" ? chunk.html : ""))
    .join("");
}

test("no paragraphs: a single html chunk and no ads", () => {
  assert.deepEqual(splitBodyForAds(""), [{ kind: "html", html: "" }]);
});

test("two paragraphs: no ads", () => {
  assert.deepEqual(kinds(paragraphsBody(2)), ["html"]);
});

test("three paragraphs: one ad after the second", () => {
  assert.deepEqual(kinds(paragraphsBody(3)), ["html", "ad", "html"]);
});

test("six and eight paragraphs: one ad after the second", () => {
  assert.deepEqual(kinds(paragraphsBody(6)), ["html", "ad", "html"]);
  assert.deepEqual(kinds(paragraphsBody(8)), ["html", "ad", "html"]);
});

test("nine paragraphs: ads after the second and the sixth", () => {
  const chunks = splitBodyForAds(paragraphsBody(9));
  assert.deepEqual(
    chunks.map((chunk) => chunk.kind),
    ["html", "ad", "html", "ad", "html"],
  );
  if (chunks[0].kind === "html") assert.match(chunks[0].html, /Paragraph 2<\/p>$/);
  if (chunks[2].kind === "html") assert.match(chunks[2].html, /Paragraph 3<\/p>[\s\S]*Paragraph 6<\/p>$/);
  if (chunks[4].kind === "html") assert.match(chunks[4].html, /^<p>Paragraph 7<\/p>/);
});

test("twelve and twenty-five paragraphs: two ads", () => {
  for (const count of [12, 25]) {
    assert.deepEqual(
      kinds(paragraphsBody(count)),
      ["html", "ad", "html", "ad", "html"],
      `paragraphs: ${count}`,
    );
  }
});

test("never inserts an ad after the last paragraph", () => {
  const chunks = splitBodyForAds(paragraphsBody(3), { afterShort: 3 });
  assert.deepEqual(chunks, [{ kind: "html", html: paragraphsBody(3) }]);
});

test("keeps anchors, images and iframes intact", () => {
  const html =
    '<p>First <a href="https://example.com/" target="_blank">link</a></p>' +
    '<p><img src="/img.webp" alt="cover" width="640" height="480"></p>' +
    '<p><iframe src="https://www.youtube.com/embed/abc" title="video"></iframe></p>' +
    "<p>Fourth</p><p>Fifth</p><p>Sixth</p><p>Seventh</p><p>Eighth</p><p>Ninth</p>";

  const chunks = splitBodyForAds(html);
  assert.deepEqual(
    chunks.map((chunk) => chunk.kind),
    ["html", "ad", "html", "ad", "html"],
  );
  assert.equal(htmlText(html), html);
});

test("does not split inside an anchor that contains a nested tag", () => {
  const html =
    '<p><a href="https://example.com/"><em>First</em></a></p><p>Second</p><p>Third</p>';
  const chunks = splitBodyForAds(html);

  assert.equal(chunks[0].kind, "html");
  if (chunks[0].kind === "html") {
    assert.ok(chunks[0].html.includes("</a></p>"));
  }
  assert.equal(htmlText(html), html);
});

test("body without closing paragraphs: a single chunk", () => {
  const html = "<p>One<p>Two<p>Three";
  assert.deepEqual(splitBodyForAds(html), [{ kind: "html", html }]);
});

test("reassembles the original html exactly", () => {
  for (const count of [3, 6, 8, 9, 12, 25]) {
    const html = paragraphsBody(count);
    assert.equal(htmlText(html), html, `paragraphs: ${count}`);
  }
});

test("honours custom positions, threshold and gap", () => {
  assert.deepEqual(kinds(paragraphsBody(4)), ["html", "ad", "html"]);
  assert.deepEqual(
    kinds(paragraphsBody(5), { afterShort: 1, afterLong: 3, longThreshold: 5, minGap: 2 }),
    ["html", "ad", "html", "ad", "html"],
  );
  // A second block that does not respect minGap is dropped.
  assert.deepEqual(
    kinds(paragraphsBody(9), { afterShort: 2, afterLong: 4, longThreshold: 9, minGap: 4 }),
    ["html", "ad", "html"],
  );
});
