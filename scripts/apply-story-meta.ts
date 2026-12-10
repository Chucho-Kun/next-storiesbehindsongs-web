import "dotenv/config";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { bands, stories } from "../src/db/schema";
import {
  parseStoryMeta,
  planStoryMetaUpdate,
  storyMetaKey,
  type StoryMeta,
  type StoryMetaSnapshot,
} from "../src/lib/story-meta";

const META_DIR = "content/seo/meta";
const MANIFEST_PATH = "content/seo/meta/manifest.json";
const BACKUP_DIR = "content/seo/meta/backup";

type Manifest = {
  version: 1;
  applied: Record<string, { hash: string; appliedAt: string }>;
};

type CurrentStory = StoryMetaSnapshot & {
  id: number;
  band: string;
  song: string;
};

type Plan = {
  file: string;
  meta: StoryMeta;
  current: CurrentStory;
  action: "noop" | "update" | "conflict";
  diff: string[];
};

function args() {
  const values = process.argv.slice(2);
  return { apply: values.includes("--apply"), force: values.includes("--force") };
}

/** Solo lee `<band>/<song>.json`; ignora `backup/` y el manifiesto. */
async function readMetaFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files: string[] = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (entry.name === "backup") continue;
      files.push(...(await readMetaFiles(join(dir, entry.name))));
    } else if (
      entry.isFile() &&
      entry.name.endsWith(".json") &&
      entry.name !== "manifest.json" &&
      !entry.name.startsWith("_")
    ) {
      files.push(join(dir, entry.name));
    }
  }

  return files.sort();
}

async function readManifest(): Promise<Manifest> {
  try {
    const parsed = JSON.parse(await readFile(MANIFEST_PATH, "utf8")) as Manifest;
    if (parsed.version !== 1 || typeof parsed.applied !== "object" || !parsed.applied) {
      throw new Error("manifest has an unsupported shape");
    }
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { version: 1, applied: {} };
    }
    throw error;
  }
}

async function loadStories(): Promise<CurrentStory[]> {
  const rows = await db
    .select({
      id: stories.id,
      seoTitle: stories.seoTitle,
      seoDescription: stories.seoDescription,
      band: bands.slug,
      song: stories.slug,
    })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id));

  return rows;
}

function hashSnapshot(snapshot: StoryMetaSnapshot): string {
  return createHash("sha256")
    .update(JSON.stringify([snapshot.seoTitle ?? "", snapshot.seoDescription ?? ""]))
    .digest("hex");
}

async function exportBackup(storiesToExport: CurrentStory[]): Promise<string> {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = join(BACKUP_DIR, stamp);
  await mkdir(dir, { recursive: true });

  const payload = {
    exportedAt: new Date().toISOString(),
    stories: storiesToExport.map((story) => ({
      band: story.band,
      song: story.song,
      seoTitle: story.seoTitle,
      seoDescription: story.seoDescription,
    })),
  };

  const path = join(dir, "meta.json");
  await writeFile(path, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return path;
}

async function main() {
  const { apply, force } = args();
  const currentStories = await loadStories();
  const byKey = new Map(currentStories.map((story) => [storyMetaKey(story), story]));

  const files = await readMetaFiles(META_DIR);
  if (files.length === 0) {
    console.log(`No metadata files found in ${META_DIR}`);
    return;
  }

  const manifest = await readManifest();
  const errors: string[] = [];
  const plans: Plan[] = [];

  for (const file of files) {
    let parsed: ReturnType<typeof parseStoryMeta>;
    try {
      parsed = parseStoryMeta(JSON.parse(await readFile(file, "utf8")));
    } catch (error) {
      errors.push(`${file}: ${String(error)}`);
      continue;
    }

    if (!parsed.ok) {
      errors.push(`${file}: ${parsed.errors.join("; ")}`);
      continue;
    }

    const meta = parsed.value;
    const key = storyMetaKey(meta);
    const current = byKey.get(key);
    if (!current) {
      errors.push(`${file}: story ${key} does not exist in the database`);
      continue;
    }

    const plan = planStoryMetaUpdate(current, meta);
    const appliedHash = manifest.applied[key]?.hash;
    const action =
      appliedHash && hashSnapshot(current) !== appliedHash ? "conflict" : plan.action;

    plans.push({ file, meta, current, action, diff: plan.diff });

    if (action === "conflict" && !force) {
      errors.push(`${file}: conflict; use --force only after reviewing the change`);
    }
  }

  for (const plan of plans) {
    const key = storyMetaKey(plan.meta);
    const prefix = apply ? "apply" : "dry-run";
    console.log(
      `${prefix} ${plan.action} ${key}${plan.diff.length ? ` (${plan.diff.join(", ")})` : ""}`,
    );
  }

  if (errors.length > 0) {
    for (const error of errors) console.error(`ERROR ${error}`);
    if (!apply) return;
    process.exitCode = 1;
    return;
  }

  if (!apply) {
    console.log("\nDry-run complete. Use --apply to write.");
    return;
  }

  const writable = plans.filter(
    (plan) => plan.action === "update" || (plan.action === "conflict" && force),
  );
  if (writable.length === 0) {
    console.log("Nothing to apply.");
    return;
  }

  const backup = await exportBackup(writable.map((plan) => plan.current));
  console.log(`Backup written to ${backup}`);

  const now = new Date();
  await db.transaction(async (tx) => {
    for (const plan of writable) {
      await tx
        .update(stories)
        .set({
          seoTitle: plan.meta.seoTitle,
          seoDescription: plan.meta.seoDescription,
          contentUpdatedAt: now,
        })
        .where(eq(stories.id, plan.current.id));

      const key = storyMetaKey(plan.meta);
      manifest.applied[key] = {
        hash: hashSnapshot(plan.meta),
        appliedAt: now.toISOString(),
      };
    }
  });

  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Applied ${writable.length} metadata files. Manifest: ${MANIFEST_PATH}`);
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
