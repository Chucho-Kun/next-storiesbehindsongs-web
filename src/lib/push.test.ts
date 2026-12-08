import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildPushPayload,
  classifyPushStatus,
  createPushTag,
  inferPushService,
  validatePushCopy,
  validatePushDestination,
  validatePushImage,
  validatePushSubscription,
  withPushUtm,
} from "./push";
import { sanitizeNotificationId } from "./push-open";

const ORIGIN = "https://storiesbehindsongs.com";
const ENDPOINT = "https://fcm.googleapis.com/fcm/send/abc123";
const P256DH = Buffer.alloc(65, 1).toString("base64url");
const AUTH = Buffer.alloc(16, 2).toString("base64url");

test("accepts same-origin paths and https site URLs", () => {
  const path = validatePushDestination("/bands/nirvana/", ORIGIN);
  assert.equal(path.url, `${ORIGIN}/bands/nirvana/`);
  assert.equal(path.external, false);

  const absolute = validatePushDestination(`${ORIGIN}/read/pink-floyd/another-brick-in-the-wall/`, ORIGIN);
  assert.equal(absolute.url, `${ORIGIN}/read/pink-floyd/another-brick-in-the-wall/`);
  assert.equal(absolute.external, false);
});

test("accepts YouTube destinations, including m. and music.", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=abc",
    "https://m.youtube.com/watch?v=abc",
    "https://music.youtube.com/watch?v=abc",
    "https://youtu.be/abc",
  ]) {
    const destination = validatePushDestination(url, ORIGIN);
    assert.equal(destination.external, true, url);
  }
});

test("rejects destinations outside the site and YouTube", () => {
  for (const url of [
    "https://example.com/story",
    "http://storiesbehindsongs.com/story",
    "javascript:alert(1)",
    "data:text/html,hello",
    "//evil.example/story",
    "https://user:pass@storiesbehindsongs.com/story",
    "ftp://storiesbehindsongs.com/story",
    "bands/nirvana/",
  ]) {
    assert.throws(() => validatePushDestination(url, ORIGIN), url);
  }
});

test("validates images as site paths or https URLs", () => {
  assert.equal(
    validatePushImage("/covers/nirvana-aneurysm.webp", ORIGIN),
    `${ORIGIN}/covers/nirvana-aneurysm.webp`,
  );
  assert.equal(
    validatePushImage("https://cdn.example.com/cover.webp", ORIGIN),
    "https://cdn.example.com/cover.webp",
  );

  for (const image of [
    "http://cdn.example.com/cover.webp",
    "javascript:alert(1)",
    "//cdn.example.com/cover.webp",
    "covers/cover.webp",
  ]) {
    assert.throws(() => validatePushImage(image, ORIGIN), image);
  }
});

test("adds UTM parameters while keeping query and hash", () => {
  const url = withPushUtm(
    `${ORIGIN}/bands/nirvana/?ref=home#shorts`,
    "sbs-a1b2c3d4",
    ORIGIN,
  );
  const parsed = new URL(url);

  assert.equal(parsed.searchParams.get("ref"), "home");
  assert.equal(parsed.searchParams.get("utm_source"), "push");
  assert.equal(parsed.searchParams.get("utm_medium"), "notification");
  assert.equal(parsed.searchParams.get("utm_campaign"), "manual");
  assert.equal(parsed.searchParams.get("utm_content"), "sbs-a1b2c3d4");
  assert.equal(parsed.hash, "#shorts");
});

test("does not touch a URL that already has utm_source", () => {
  const raw = `${ORIGIN}/bands/nirvana/?utm_source=newsletter&utm_content=sbs-keep`;
  assert.equal(withPushUtm(raw, "sbs-a1b2c3d4", ORIGIN), raw);
});

test("builds a payload with an absolute icon and optional image", () => {
  const payload = buildPushPayload({
    title: "New: Nirvana music shorts",
    body: "Six new shorts are live.",
    url: `${ORIGIN}/bands/nirvana/`,
    image: `${ORIGIN}/covers/nirvana-aneurysm.webp`,
    tag: "sbs-a1b2c3d4",
    siteOrigin: ORIGIN,
  });

  assert.equal(payload.icon, `${ORIGIN}/icons/icon-192.png`);
  assert.equal(payload.image, `${ORIGIN}/covers/nirvana-aneurysm.webp`);
  assert.equal(payload.tag, "sbs-a1b2c3d4");

  const withoutImage = buildPushPayload({
    title: "Title",
    body: "Body",
    url: `${ORIGIN}/`,
    tag: "sbs-a1b2c3d4",
    siteOrigin: ORIGIN,
  });
  assert.equal("image" in withoutImage, false);
});

test("creates a public tag with 8 hex characters", () => {
  assert.equal(
    createPushTag(() => "1234abcd-0000-4000-8000-000000000000"),
    "sbs-1234abcd",
  );
  assert.match(createPushTag(), /^sbs-[0-9a-f]{8}$/);
});

test("validates subscription endpoints against the push service allowlist", () => {
  const subscription = validatePushSubscription({
    endpoint: ENDPOINT,
    keys: { p256dh: P256DH, auth: AUTH },
  });

  assert.equal(subscription.endpoint, ENDPOINT);
  assert.equal(subscription.keys.auth, AUTH);

  for (const endpoint of [
    "http://fcm.googleapis.com/fcm/send/abc",
    "https://evil-fcm.googleapis.com/fcm/send/abc",
    "https://internal.example/fcm/send/abc",
    "https://user:pass@fcm.googleapis.com/fcm/send/abc",
    "https://fcm.googleapis.com/fcm/send/abc#fragment",
    `https://fcm.googleapis.com/${"a".repeat(500)}`,
  ]) {
    assert.throws(
      () => validatePushSubscription({ endpoint, keys: { p256dh: P256DH, auth: AUTH } }),
      endpoint,
    );
  }
});

test("rejects subscription keys with the wrong decoded length", () => {
  assert.throws(() =>
    validatePushSubscription({
      endpoint: ENDPOINT,
      keys: { p256dh: Buffer.alloc(64).toString("base64url"), auth: AUTH },
    }),
  );
  assert.throws(() =>
    validatePushSubscription({
      endpoint: ENDPOINT,
      keys: { p256dh: P256DH, auth: Buffer.alloc(15).toString("base64url") },
    }),
  );
  assert.throws(() =>
    validatePushSubscription({ endpoint: ENDPOINT, keys: null }),
  );
  assert.throws(() =>
    validatePushSubscription({ endpoint: ENDPOINT }),
  );
});

test("classifies push responses as success, remove, retry or fatal", () => {
  assert.equal(classifyPushStatus(200), "success");
  assert.equal(classifyPushStatus(204), "success");
  assert.equal(classifyPushStatus(404), "remove");
  assert.equal(classifyPushStatus(410), "remove");
  assert.equal(classifyPushStatus(429), "retry");
  assert.equal(classifyPushStatus(500), "retry");
  assert.equal(classifyPushStatus(503), "retry");
  assert.equal(classifyPushStatus(400), "fatal");
  assert.equal(classifyPushStatus(401), "fatal");
  assert.equal(classifyPushStatus(403), "fatal");
  assert.equal(classifyPushStatus(422), "fatal");
});

test("infers the push service from the endpoint host", () => {
  assert.equal(inferPushService(ENDPOINT), "FCM");
  assert.equal(
    inferPushService("https://updates.push.services.mozilla.com/wpush/v2/abc"),
    "Mozilla",
  );
  assert.equal(
    inferPushService("https://wns2-w.notify.windows.com/w/?token=abc"),
    "WNS",
  );
  assert.equal(
    inferPushService("https://web.push.apple.com/QGVsbG8"),
    "Apple",
  );
  assert.equal(inferPushService("not a url"), "Unknown");
});

test("validates push copy limits and line breaks", () => {
  assert.deepEqual(validatePushCopy("  Title  ", " Body "), {
    title: "Title",
    body: "Body",
  });
  assert.throws(() => validatePushCopy("", "Body"));
  assert.throws(() => validatePushCopy("Title", ""));
  assert.throws(() => validatePushCopy("a".repeat(81), "Body"));
  assert.throws(() => validatePushCopy("Title", "a".repeat(201)));
  assert.throws(() => validatePushCopy("Ti\ntle", "Body"));
  assert.throws(() => validatePushCopy("Title", "Bo\rdy"));
});

test("sanitizes the utm_content used as notification_id", () => {
  assert.equal(sanitizeNotificationId("sbs-a1b2c3d4"), "sbs-a1b2c3d4");
  assert.equal(sanitizeNotificationId(""), "push");
  assert.equal(sanitizeNotificationId(null), "push");
  assert.equal(sanitizeNotificationId("bad id!"), "push");
  assert.equal(sanitizeNotificationId("a".repeat(33)), "push");
});
