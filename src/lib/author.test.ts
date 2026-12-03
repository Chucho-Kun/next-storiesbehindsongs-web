import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AUTHOR,
  AUTHOR_ID,
  AUTHOR_PATH,
  authorInitials,
  buildPersonJsonLd,
  buildProfilePageJsonLd,
} from "./author";
import { buildOrganizationJsonLd, ORGANIZATION_ID } from "./organization";
import { SOCIAL_LINKS } from "./site";

test("builds the author path from the slug", () => {
  assert.equal(AUTHOR_PATH, "/author/jesus-peralta/");
  assert.equal(AUTHOR.slug, "jesus-peralta");
  assert.match(AUTHOR.bio, /stories behind songs/i);
});

test("derives up to two initials for the avatar", () => {
  assert.equal(authorInitials("Jesus Peralta"), "JP");
  assert.equal(authorInitials("  jesus   peralta "), "JP");
  assert.equal(authorInitials("Cher"), "C");
  assert.equal(authorInitials("   "), "");
});

test("person schema is a Person with the author id and no image", () => {
  const person = buildPersonJsonLd();

  assert.equal(person["@type"], "Person");
  assert.equal(person["@id"], AUTHOR_ID);
  assert.equal(person.name, "Jesus Peralta");
  assert.equal("image" in person, false);
  assert.deepEqual(person.sameAs, []);
  assert.ok(person.knowsAbout.length > 0);
});

test("profile page schema points at the author entity", () => {
  const page = buildProfilePageJsonLd();

  assert.equal(page["@type"], "ProfilePage");
  assert.deepEqual(page.mainEntity, { "@id": AUTHOR_ID });
});

test("organization schema links its founder to the author", () => {
  const org = buildOrganizationJsonLd();

  assert.equal(org["@type"], "Organization");
  assert.equal(org["@id"], ORGANIZATION_ID);
  assert.deepEqual(org.founder, { "@id": AUTHOR_ID });
  assert.deepEqual(
    org.sameAs,
    SOCIAL_LINKS.map((link) => link.href),
  );
});
