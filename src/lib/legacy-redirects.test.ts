import assert from "node:assert/strict";
import { test } from "node:test";
import { LEGACY_REDIRECTS, legacyRedirectsForNext } from "./legacy-redirects";

test("every source is an absolute path pattern", () => {
  for (const rule of LEGACY_REDIRECTS) {
    assert.ok(rule.source.startsWith("/"), `source must start with /: ${rule.source}`);
    assert.ok(!rule.source.startsWith("//"), `source must not be protocol-relative: ${rule.source}`);
  }
});

test("sources are unique", () => {
  const seen = new Set<string>();
  for (const rule of LEGACY_REDIRECTS) {
    assert.equal(seen.has(rule.source), false, `duplicate source: ${rule.source}`);
    seen.add(rule.source);
  }
});

test("no destination points at a private route", () => {
  for (const rule of LEGACY_REDIRECTS) {
    assert.equal(rule.destination.startsWith("/api/"), false, rule.source);
    assert.equal(rule.destination.startsWith("/admin/"), false, rule.source);
    assert.equal(rule.destination.startsWith("/search/"), false, rule.source);
  }
});

test("maps the main legacy trees by pattern", () => {
  const map = new Map(LEGACY_REDIRECTS.map((rule) => [rule.source, rule.destination]));

  assert.equal(map.get("/index.php"), "/");
  assert.equal(map.get("/en/"), "/");
  assert.equal(map.get("/en/:path*"), "/:path*/");
  assert.equal(map.get("/es/"), "/");
  assert.equal(map.get("/bandas/"), "/bands/");
  assert.equal(map.get("/bandas/:band/"), "/bands/:band/");
  assert.equal(map.get("/banda/:band.php"), "/bands/:band/");
  assert.equal(map.get("/leer/:band/:song/"), "/read/:band/:song/");
  assert.equal(map.get("/videoclip/:band/:song/"), "/videos/:band/:song/");
  assert.equal(map.get("/quienes-somos/"), "/about/");
  assert.equal(map.get("/aviso-privacidad/"), "/notice-of-privacy/");
  assert.equal(map.get("/contacto/"), "/contact/");
  assert.equal(map.get("/sitemaps/:file"), "/sitemap.xml");
  assert.equal(map.get("/feed/rss.xml"), "/feed.xml");
  assert.equal(map.get("/plataforma/:path*"), "/");
});

test("does not redirect the routes that already exist", () => {
  const sources = LEGACY_REDIRECTS.map((rule) => rule.source);
  assert.equal(sources.includes("/read/:band/:song/"), false);
  assert.equal(sources.includes("/videos/:band/:song/"), false);
});

test("returns Next redirects with statusCode 301", () => {
  const redirects = legacyRedirectsForNext();

  assert.equal(redirects.length, LEGACY_REDIRECTS.length);
  for (const redirect of redirects) {
    assert.equal(redirect.statusCode, 301);
    assert.equal("permanent" in redirect, false);
  }
});
