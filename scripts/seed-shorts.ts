import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { bands, stories } from "../src/db/schema";
import { parseShortsInventory, type ShortEntry } from "../src/lib/shorts";

const INVENTORY_PATH = "content/shorts/en.json";
const BACKUP_ROOT = "scripts/.backups";

type CurrentShort = {
  id: number;
  band: string;
  song: string;
  shortId: string | null;
  shortTitle: string | null;
  shortDescription: string | null;
  shortPublishedAt: Date | null;
  shortDurationSeconds: number | null;
};

type ShortPlan = {
  entry: ShortEntry;
  current: CurrentShort;
  action: "set" | "skip";
  diff: string[];
};

/** Los cinco campos que escribe el seed; el resto de `stories` no se toca. */
function target(entry: ShortEntry) {
  return {
    shortId: entry.youtubeId,
    shortTitle: entry.title,
    shortDescription: entry.description,
    shortPublishedAt: new Date(entry.publishedAt),
    shortDurationSeconds: entry.durationSeconds,
  };
}

function usage() {
  return `Uso: npm run shorts:seed [-- --apply]

Sin argumentos hace un dry-run: valida content/shorts/en.json y muestra
SET/SKIP por canción sin escribir en la base.

  --apply   Actualiza las filas que cambian, con backup y manifiesto en
            ${BACKUP_ROOT}/shorts-{timestamp}/.

No borra shorts ausentes del JSON; solo añade o actualiza.`;
}

async function loadCurrentShorts(): Promise<CurrentShort[]> {
  const rows = await db
    .select({
      id: stories.id,
      band: bands.slug,
      song: stories.slug,
      shortId: stories.shortId,
      shortTitle: stories.shortTitle,
      shortDescription: stories.shortDescription,
      shortPublishedAt: stories.shortPublishedAt,
      shortDurationSeconds: stories.shortDurationSeconds,
    })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id));

  return rows;
}

function planShort(entry: ShortEntry, current: CurrentShort): ShortPlan {
  const next = target(entry);
  const diff: string[] = [];

  if (current.shortId !== next.shortId) diff.push("shortId");
  if (current.shortTitle !== next.shortTitle) diff.push("shortTitle");
  if (current.shortDescription !== next.shortDescription) diff.push("shortDescription");
  if (current.shortPublishedAt?.getTime() !== next.shortPublishedAt.getTime()) {
    diff.push("shortPublishedAt");
  }
  if (current.shortDurationSeconds !== next.shortDurationSeconds) {
    diff.push("shortDurationSeconds");
  }

  return { entry, current, action: diff.length > 0 ? "set" : "skip", diff };
}

function previousValues(current: CurrentShort) {
  return {
    band: current.band,
    song: current.song,
    shortId: current.shortId,
    shortTitle: current.shortTitle,
    shortDescription: current.shortDescription,
    shortPublishedAt: current.shortPublishedAt?.toISOString() ?? null,
    shortDurationSeconds: current.shortDurationSeconds,
  };
}

async function writeBackup(changed: ShortPlan[], channel: string) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = join(BACKUP_ROOT, `shorts-${stamp}`);
  await mkdir(dir, { recursive: true });

  const backup = {
    exportedAt: new Date().toISOString(),
    inventory: INVENTORY_PATH,
    shorts: changed.map((plan) => previousValues(plan.current)),
  };
  await writeFile(join(dir, "backup.json"), `${JSON.stringify(backup, null, 2)}\n`, "utf8");

  const manifest = {
    version: 1,
    appliedAt: backup.exportedAt,
    inventory: INVENTORY_PATH,
    channel,
    changed: changed.map((plan) => ({
      band: plan.entry.band,
      song: plan.entry.song,
      fields: plan.diff,
      youtubeId: plan.entry.youtubeId,
    })),
  };
  await writeFile(join(dir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return dir;
}

async function main() {
  const values = process.argv.slice(2);
  if (values.includes("--help") || values.includes("-h")) {
    console.log(usage());
    return;
  }
  const apply = values.includes("--apply");

  let parsedInventory;
  try {
    parsedInventory = parseShortsInventory(
      JSON.parse(await readFile(INVENTORY_PATH, "utf8")),
    );
  } catch (error) {
    console.error(`ERROR ${INVENTORY_PATH}: ${String(error)}`);
    process.exitCode = 1;
    return;
  }

  if (!parsedInventory.ok) {
    console.error(`ERROR ${INVENTORY_PATH} no es válido:`);
    for (const error of parsedInventory.errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }

  const inventory = parsedInventory.value;
  const byKey = new Map(
    (await loadCurrentShorts()).map((row) => [`${row.band}/${row.song}`, row]),
  );

  const errors: string[] = [];
  const plans: ShortPlan[] = [];

  for (const entry of inventory.shorts) {
    const key = `${entry.band}/${entry.song}`;
    const current = byKey.get(key);
    if (!current) {
      errors.push(`${key}: la historia no existe en la base`);
      continue;
    }
    plans.push(planShort(entry, current));
  }

  const prefix = apply ? "apply" : "dry-run";
  for (const plan of plans) {
    const key = `${plan.entry.band}/${plan.entry.song}`;
    const detail = plan.diff.length > 0 ? ` (${plan.diff.join(", ")})` : "";
    console.log(`${prefix} ${plan.action === "set" ? "SET" : "SKIP"} ${key}${detail}`);
  }

  if (errors.length > 0) {
    for (const error of errors) console.error(`ERROR ${error}`);
    process.exitCode = 1;
    return;
  }

  const changed = plans.filter((plan) => plan.action === "set");

  if (!apply) {
    console.log(
      `\nDry-run complete: ${changed.length} SET, ${plans.length - changed.length} SKIP, ${inventory.shorts.length} filas. Usa --apply para escribir.`,
    );
    return;
  }

  if (changed.length === 0) {
    console.log("\nNada que actualizar; no se escribe backup.");
    return;
  }

  const dir = await writeBackup(changed, inventory.channel);
  console.log(`Backup y manifiesto en ${dir}`);

  await db.transaction(async (tx) => {
    for (const plan of changed) {
      await tx.update(stories).set(target(plan.entry)).where(eq(stories.id, plan.current.id));
    }
  });

  console.log(`\nApplied ${changed.length} shorts from ${INVENTORY_PATH}.`);
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
