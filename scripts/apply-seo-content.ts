import "dotenv/config";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { bands, stories } from "../src/db/schema";
import {
  contentPayload,
  hashPayload,
  parseStoryBackup,
  parseStoryContent,
  planStoryRestore,
  planStoryUpdate,
  snapshotPayload,
  type StoryBackupEntry,
  type StoryContent,
  type StorySnapshot,
} from "../src/lib/content-sync";

const CONTENT_DIR = "content/seo/stories";
const MANIFEST_PATH = "content/seo/manifest.json";
const BACKUP_DIR = "content/seo/backup";

type Manifest = {
  version: 1;
  applied: Record<string, { hash: string; appliedAt: string }>;
};

type CurrentStory = StorySnapshot & {
  id: number;
  band: string;
  song: string;
};

function args() {
  const values = process.argv.slice(2);
  const restoreIndex = values.indexOf("--restore");
  const restore = restoreIndex >= 0 ? values[restoreIndex + 1] : null;

  if (restoreIndex >= 0 && (!restore || restore.startsWith("--"))) {
    throw new Error("--restore needs a path to a backup stories.json file");
  }

  return {
    apply: values.includes("--apply"),
    exportOnly: values.includes("--export"),
    force: values.includes("--force"),
    restore,
  };
}

async function readJsonFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files: string[] = [];

  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await readJsonFiles(path)));
    } else if (entry.isFile() && entry.name.endsWith(".json") && !entry.name.startsWith("_")) {
      files.push(path);
    }
  }

  return files.sort();
}

async function readManifest(): Promise<Manifest> {
  try {
    const raw = await readFile(MANIFEST_PATH, "utf8");
    const parsed = JSON.parse(raw) as Manifest;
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
      bodyHtml: stories.bodyHtml,
      faqs: stories.faqs,
      factSheet: stories.factSheet,
      band: bands.slug,
      song: stories.slug,
    })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id));

  return rows.map((row) => ({
    id: row.id,
    band: row.band,
    song: row.song,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    bodyHtml: row.bodyHtml,
    faqs: row.faqs,
    factSheet: row.factSheet,
  }));
}

function snapshotOf(story: CurrentStory): StorySnapshot {
  return {
    seoTitle: story.seoTitle,
    seoDescription: story.seoDescription,
    bodyHtml: story.bodyHtml,
    faqs: story.faqs,
    factSheet: story.factSheet,
  };
}

async function exportBackup(storiesToExport: CurrentStory[]) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = join(BACKUP_DIR, stamp);
  await mkdir(dir, { recursive: true });

  const payload = {
    exportedAt: new Date().toISOString(),
    stories: storiesToExport.map((story) => ({
      band: story.band,
      song: story.song,
      ...snapshotOf(story),
    })),
  };

  const path = join(dir, "stories.json");
  await writeFile(path, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return path;
}

async function restoreBackup(
  path: string,
  currentStories: CurrentStory[],
  apply: boolean,
) {
  const parsed = parseStoryBackup(JSON.parse(await readFile(path, "utf8")));
  if (!parsed.ok) {
    throw new Error(`${path}: ${parsed.errors.join("; ")}`);
  }

  const byKey = new Map(currentStories.map((story) => [`${story.band}/${story.song}`, story]));
  const errors: string[] = [];
  const plans: {
    backup: StoryBackupEntry;
    current: CurrentStory;
    action: "noop" | "restore";
    diff: string[];
  }[] = [];

  for (const backup of parsed.value.stories) {
    const key = `${backup.band}/${backup.song}`;
    const current = byKey.get(key);
    if (!current) {
      errors.push(`${key}: story does not exist in the database`);
      continue;
    }

    const plan = planStoryRestore({ current: snapshotOf(current), backup });
    plans.push({ backup, current, action: plan.action, diff: plan.diff });
  }

  if (errors.length > 0) {
    for (const error of errors) console.error(`ERROR ${error}`);
    process.exitCode = 1;
    return;
  }

  const prefix = apply ? "restore" : "dry-run restore";
  for (const plan of plans) {
    const key = `${plan.backup.band}/${plan.backup.song}`;
    console.log(`${prefix} ${plan.action} ${key}${plan.diff.length ? ` (${plan.diff.join(", ")})` : ""}`);
  }

  if (!apply) {
    console.log("\nDry-run complete. Use --apply to write.");
    return;
  }

  const backup = await exportBackup(currentStories);
  console.log(`Backup of the current state written to ${backup}`);

  const manifest = await readManifest();
  const now = new Date();
  await db.transaction(async (tx) => {
    for (const plan of plans) {
      if (plan.action !== "restore") continue;

      await tx
        .update(stories)
        .set({
          seoTitle: plan.backup.seoTitle,
          seoDescription: plan.backup.seoDescription,
          bodyHtml: plan.backup.bodyHtml,
          faqs: plan.backup.faqs,
          factSheet: plan.backup.factSheet,
          contentUpdatedAt: now,
        })
        .where(eq(stories.id, plan.current.id));

      const key = `${plan.backup.band}/${plan.backup.song}`;
      manifest.applied[key] = {
        hash: hashPayload(snapshotPayload(plan.backup)),
        appliedAt: now.toISOString(),
      };
    }
  });

  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Restored ${plans.filter((plan) => plan.action === "restore").length} stories from ${path}`);
}

async function main() {
  const { apply, exportOnly, force, restore } = args();
  const currentStories = await loadStories();

  if (restore) {
    await restoreBackup(restore, currentStories, apply);
    return;
  }

  const byKey = new Map(currentStories.map((story) => [`${story.band}/${story.song}`, story]));

  if (exportOnly && !apply) {
    const path = await exportBackup(currentStories);
    console.log(`Exported ${currentStories.length} stories to ${path}`);
    return;
  }

  const files = await readJsonFiles(CONTENT_DIR);
  if (files.length === 0) {
    console.log(`No content files found in ${CONTENT_DIR}`);
    return;
  }

  const manifest = await readManifest();
  const errors: string[] = [];
  const plans: {
    file: string;
    content: StoryContent;
    current: CurrentStory;
    action: "noop" | "update" | "conflict";
    diff: string[];
  }[] = [];

  for (const file of files) {
    let parsed: ReturnType<typeof parseStoryContent>;
    try {
      parsed = parseStoryContent(JSON.parse(await readFile(file, "utf8")));
    } catch (error) {
      errors.push(`${file}: ${String(error)}`);
      continue;
    }

    if (!parsed.ok) {
      errors.push(`${file}: ${parsed.errors.join("; ")}`);
      continue;
    }

    const content = parsed.value;
    const key = `${content.band}/${content.song}`;
    const current = byKey.get(key);
    if (!current) {
      errors.push(`${file}: story ${key} does not exist in the database`);
      continue;
    }

    const appliedHash = manifest.applied[key]?.hash;
    const plan = planStoryUpdate({
      current: snapshotOf(current),
      next: content,
      appliedHash,
    });

    plans.push({ file, content, current, action: plan.action, diff: plan.diff });
  }

  for (const plan of plans) {
    const key = `${plan.content.band}/${plan.content.song}`;
    const prefix = apply ? "apply" : "dry-run";
    console.log(`${prefix} ${plan.action} ${key}${plan.diff.length ? ` (${plan.diff.join(", ")})` : ""}`);

    if (plan.action === "conflict" && !force) {
      errors.push(`${plan.file}: conflict; use --force only after reviewing the change`);
    }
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

  const backup = await exportBackup(currentStories);
  console.log(`Backup written to ${backup}`);

  const now = new Date();
  await db.transaction(async (tx) => {
    for (const plan of plans) {
      if (plan.action === "update" || (plan.action === "conflict" && force)) {
        await tx
          .update(stories)
          .set({
            seoTitle: plan.content.seoTitle,
            seoDescription: plan.content.seoDescription,
            bodyHtml: plan.content.bodyHtml,
            faqs: plan.content.faqs,
            factSheet: plan.content.factSheet ?? null,
            contentUpdatedAt: now,
          })
          .where(eq(stories.id, plan.current.id));
      }

      const key = `${plan.content.band}/${plan.content.song}`;
      manifest.applied[key] = {
        hash: hashPayload(contentPayload(plan.content)),
        appliedAt: now.toISOString(),
      };
    }
  });

  await mkdir("content/seo", { recursive: true });
  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Applied ${plans.length} files. Manifest: ${MANIFEST_PATH}`);
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
