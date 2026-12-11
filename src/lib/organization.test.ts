import assert from "node:assert/strict";
import { test } from "node:test";
import { buildOrganizationJsonLd, ORGANIZATION_ID, ORGANIZATION_LOGO } from "./organization";

test("the logo is a raster image with its dimensions", () => {
  const logo = buildOrganizationJsonLd().logo as typeof ORGANIZATION_LOGO;
  assert.equal(logo["@type"], "ImageObject");
  assert.equal(logo.url, "https://storiesbehindsongs.com/brand/logo-512.png");
  assert.equal(logo.width, 512);
  assert.equal(logo.height, 512);
  assert.ok(!logo.url.endsWith(".svg"), "Google no usa SVG como logo de marca");
});

test("the organization keeps its id, url and social profiles", () => {
  const org = buildOrganizationJsonLd();
  assert.equal(org["@id"], ORGANIZATION_ID);
  assert.equal(org["@id"], "https://storiesbehindsongs.com/#organization");
  assert.equal(org.url, "https://storiesbehindsongs.com/");
  assert.equal(org.sameAs.length, 9);
});

test("the publisher reference of an article resolves to this node", () => {
  assert.equal(buildOrganizationJsonLd()["@id"], ORGANIZATION_ID);
});
