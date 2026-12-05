import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import manifest from "../app/manifest";

test("manifest has the required installability fields", () => {
  const data = manifest();

  assert.equal(data.id, "/");
  assert.equal(data.name, "Stories Behind Songs");
  assert.equal(data.short_name, "Stories");
  assert.equal(data.start_url, "/");
  assert.equal(data.scope, "/");
  assert.equal(data.display, "standalone");
  assert.equal(data.theme_color, "#000000");
  assert.equal(data.background_color, "#ffffff");
  assert.ok(data.description && data.description.length > 20);
  assert.ok(data.icons && data.icons.length >= 4);
});

test("manifest icons include 192 and 512 any and maskable entries", () => {
  const icons = manifest().icons ?? [];
  const has = (sizes: string, purpose: string) =>
    icons.some((icon) => icon.sizes === sizes && icon.purpose === purpose);

  assert.ok(has("192x192", "any"));
  assert.ok(has("512x512", "any"));
  assert.ok(has("192x192", "maskable"));
  assert.ok(has("512x512", "maskable"));
});

test("generated icon files have the declared dimensions and purpose", async () => {
  const icons = manifest().icons ?? [];
  const entries = [
    ...icons.map((icon) => ({
      src: icon.src,
      sizes: icon.sizes,
      maskable: icon.purpose === "maskable",
      apple: false,
    })),
    {
      src: "/apple-touch-icon.png",
      sizes: "180x180",
      maskable: false,
      apple: true,
    },
  ];

  for (const { src, sizes, maskable, apple } of entries) {
    assert.ok(sizes);

    const [width, height] = sizes.split("x").map(Number);
    const file = path.join(process.cwd(), "public", src.replace(/^\//, ""));
    const metadata = await sharp(file).metadata();

    assert.equal(metadata.width, width, `${src} width`);
    assert.equal(metadata.height, height, `${src} height`);

    if (maskable) {
      assert.equal(metadata.hasAlpha, false, `${src} maskable must be opaque`);
    } else if (apple) {
      assert.equal(metadata.hasAlpha, false, `${src} apple icon must be opaque`);
    } else {
      assert.equal(metadata.hasAlpha, true, `${src} any icon keeps alpha`);
    }
  }
});
