import "dotenv/config";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import * as webpush from "web-push";
import { WebPushError } from "web-push";
import { db } from "../src/db";
import { pushNotifications, pushSubscriptions } from "../src/db/schema";
import {
  buildPushPayload,
  classifyPushStatus,
  createPushTag,
  inferPushService,
  normalizeSiteOrigin,
  PushValidationError,
  validatePushCopy,
  validatePushDestination,
  validatePushImage,
  withPushUtm,
} from "../src/lib/push";

const CONCURRENCY = 10;
const MAX_FAILURES = 5;
const PREVIEW_TAG = "sbs-preview";
const DEFAULT_SITE_URL = "https://storiesbehindsongs.com";

type Options = {
  title?: string;
  body?: string;
  url?: string;
  image?: string;
  noImage: boolean;
  send: boolean;
  list: boolean;
  history: boolean;
  disable?: number;
  only?: number[];
  help: boolean;
};

type TargetSubscription = {
  id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
};

function usage() {
  return `Uso:
  npm run push:send -- --title "..." --body "..." --url "/..." --image "/..."
  npm run push:send -- --title "..." --body "..." --url "/..." --no-image
  npm run push:send -- --title "..." --body "..." --url "/..." --image "..." --send
  npm run push:send -- --list
  npm run push:send -- --history
  npm run push:send -- --disable <id>

Sin --send es un dry-run: valida, cuenta suscriptores y muestra el payload
final sin escribir ni enviar. --send exige PUSH_SEND_ENABLED="true" y las
claves VAPID en el entorno del operador.`;
}

function parseOptions(argv: string[]): Options {
  const options: Options = {
    noImage: false,
    send: false,
    list: false,
    history: false,
    help: false,
  };

  function requireValue(name: string, index: number): string {
    const value = argv[index];
    if (value === undefined || value.startsWith("--")) {
      throw new PushValidationError(`${name} requires a value.`);
    }
    return value;
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    switch (arg) {
      case "--title":
        options.title = requireValue(arg, ++index);
        break;
      case "--body":
        options.body = requireValue(arg, ++index);
        break;
      case "--url":
        options.url = requireValue(arg, ++index);
        break;
      case "--image":
        options.image = requireValue(arg, ++index);
        break;
      case "--no-image":
        options.noImage = true;
        break;
      case "--send":
        options.send = true;
        break;
      case "--list":
        options.list = true;
        break;
      case "--history":
        options.history = true;
        break;
      case "--disable": {
        const raw = requireValue(arg, ++index);
        const id = Number(raw);
        if (!Number.isInteger(id) || id <= 0) {
          throw new PushValidationError("--disable requires a positive id.");
        }
        options.disable = id;
        break;
      }
      case "--only": {
        const raw = requireValue(arg, ++index);
        const ids = raw.split(",").map((value) => Number(value.trim()));
        if (ids.length === 0 || ids.some((id) => !Number.isInteger(id) || id <= 0)) {
          throw new PushValidationError("--only requires a comma-separated list of ids.");
        }
        options.only = [...new Set(ids)];
        break;
      }
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        throw new PushValidationError(`Unknown argument: ${arg}`);
    }
  }

  if (options.image !== undefined && options.noImage) {
    throw new PushValidationError("--image and --no-image are mutually exclusive.");
  }

  return options;
}

function describeDatabase(): string {
  const raw = process.env.DATABASE_URL;
  if (!raw) return "DATABASE_URL is not set";

  try {
    const url = new URL(raw);
    const database = url.pathname.replace(/^\//, "") || "(default)";
    return `${url.hostname}:${url.port || "5432"}/${database}`;
  } catch {
    return "DATABASE_URL is not a valid URL";
  }
}

function formatDate(value: Date | null): string {
  return value ? value.toISOString().replace("T", " ").slice(0, 19) : "—";
}

function siteOrigin(): string {
  return normalizeSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL);
}

function validateImageOption(options: Options, origin: string): string | undefined {
  if (options.noImage) return undefined;
  if (!options.image) {
    throw new PushValidationError(
      "Image URL is required. Use --no-image only when the operator explicitly says there is no image.",
    );
  }
  return validatePushImage(options.image, origin);
}

function validateCopyOptions(options: Options) {
  if (!options.title) throw new PushValidationError("--title is required.");
  if (!options.body) throw new PushValidationError("--body is required.");
  if (!options.url) throw new PushValidationError("--url is required.");

  return validatePushCopy(options.title, options.body);
}

async function targetSubscriptions(only?: number[]): Promise<TargetSubscription[]> {
  return db
    .select({
      id: pushSubscriptions.id,
      endpoint: pushSubscriptions.endpoint,
      p256dh: pushSubscriptions.p256dh,
      auth: pushSubscriptions.auth,
    })
    .from(pushSubscriptions)
    .where(
      only && only.length > 0
        ? and(isNull(pushSubscriptions.disabledAt), inArray(pushSubscriptions.id, only))
        : isNull(pushSubscriptions.disabledAt),
    )
    .orderBy(pushSubscriptions.id);
}

async function runList() {
  const rows = await db
    .select()
    .from(pushSubscriptions)
    .orderBy(desc(pushSubscriptions.createdAt), desc(pushSubscriptions.id))
    .limit(50);

  console.log(`Database: ${describeDatabase()}`);
  console.log(`${rows.length} subscription(s) shown (max 50).\n`);

  if (rows.length === 0) {
    console.log("No subscriptions.");
    return;
  }

  console.table(
    rows.map((row) => ({
      id: row.id,
      service: inferPushService(row.endpoint),
      created_at: formatDate(row.createdAt),
      last_success_at: formatDate(row.lastSuccessAt),
      failures: row.failureCount,
      status: row.disabledAt ? "disabled" : "active",
    })),
  );
}

async function runHistory() {
  const rows = await db
    .select()
    .from(pushNotifications)
    .orderBy(desc(pushNotifications.createdAt), desc(pushNotifications.id))
    .limit(10);

  console.log(`Database: ${describeDatabase()}`);

  if (rows.length === 0) {
    console.log("No notifications sent.");
    return;
  }

  console.log("Last 10 notifications:\n");
  for (const row of rows) {
    console.log(
      `${formatDate(row.createdAt)}  ${row.tag}  [${row.title}]`,
    );
    console.log(
      `  ${row.url}\n  sent ${row.sentCount} / failed ${row.failedCount} / removed ${row.removedCount} / total ${row.totalCount}`,
    );
  }
}

async function runDisable(id: number) {
  const updated = await db
    .update(pushSubscriptions)
    .set({ disabledAt: new Date() })
    .where(eq(pushSubscriptions.id, id))
    .returning({ id: pushSubscriptions.id });

  if (updated.length === 0) {
    console.log(`Subscription ${id} not found.`);
    return;
  }

  console.log(`Subscription ${id} disabled. It will not receive future sends.`);
}

function failureUpdate() {
  return {
    failureCount: sql`${pushSubscriptions.failureCount} + 1`,
    disabledAt: sql`case when ${pushSubscriptions.failureCount} + 1 >= ${MAX_FAILURES} then now() else ${pushSubscriptions.disabledAt} end`,
  };
}

async function sendNotification(
  targets: TargetSubscription[],
  payload: ReturnType<typeof buildPushPayload>,
) {
  let sent = 0;
  let failed = 0;
  let removed = 0;
  let fatalId: number | null = null;
  let fatalStatus: number | null = null;
  let nextIndex = 0;

  async function worker() {
    while (fatalId === null) {
      const index = nextIndex;
      nextIndex += 1;
      const target = targets[index];
      if (!target) return;

      try {
        await webpush.sendNotification(
          {
            endpoint: target.endpoint,
            keys: { p256dh: target.p256dh, auth: target.auth },
          },
          JSON.stringify(payload),
          { TTL: 86_400, urgency: "normal", timeout: 10_000 },
        );

        sent += 1;
        await db
          .update(pushSubscriptions)
          .set({ lastSuccessAt: new Date(), failureCount: 0 })
          .where(eq(pushSubscriptions.id, target.id));
      } catch (error) {
        if (error instanceof WebPushError) {
          const kind = classifyPushStatus(error.statusCode);

          if (kind === "remove") {
            removed += 1;
            await db
              .update(pushSubscriptions)
              .set({
                disabledAt: new Date(),
                failureCount: sql`${pushSubscriptions.failureCount} + 1`,
              })
              .where(eq(pushSubscriptions.id, target.id));
            continue;
          }

          if (kind === "fatal") {
            // Una VAPID mal puesta devuelve 401/403 a todos. No se tocan
            // failure_count ni disabled_at para no vaciar la lista.
            fatalId = target.id;
            fatalStatus = error.statusCode;
            failed += 1;
            return;
          }

          failed += 1;
          await db
            .update(pushSubscriptions)
            .set(failureUpdate())
            .where(eq(pushSubscriptions.id, target.id));
          continue;
        }

        // Fallo de red o timeout individual: cuenta como retry.
        failed += 1;
        await db
          .update(pushSubscriptions)
          .set(failureUpdate())
          .where(eq(pushSubscriptions.id, target.id));
      }
    }
  }

  const workers = Math.min(CONCURRENCY, targets.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));

  return { sent, failed, removed, fatalId, fatalStatus };
}

async function runSend(options: Options) {
  if (process.env.PUSH_SEND_ENABLED !== "true") {
    throw new PushValidationError(
      'PUSH_SEND_ENABLED is not "true". Sending is disabled on this machine.',
    );
  }

  const subject = process.env.VAPID_SUBJECT;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!subject || !publicKey || !privateKey) {
    throw new PushValidationError(
      "VAPID_SUBJECT, NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are required to send.",
    );
  }

  const origin = siteOrigin();
  const copy = validateCopyOptions(options);
  const destination = validatePushDestination(options.url!, origin);
  const image = validateImageOption(options, origin);
  const tag = createPushTag();
  const finalUrl = withPushUtm(destination.url, tag, origin);
  const payload = buildPushPayload({
    ...copy,
    url: finalUrl,
    image,
    tag,
    siteOrigin: origin,
  });

  const targets = await targetSubscriptions(options.only);

  console.log(`Database: ${describeDatabase()}`);
  console.log(`Active subscriptions: ${targets.length}`);

  if (targets.length === 0) {
    console.log("No active subscriptions. Nothing was sent or recorded.");
    return;
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
  } catch (error) {
    throw new PushValidationError(
      `VAPID configuration is invalid: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const [history] = await db
    .insert(pushNotifications)
    .values({
      title: copy.title,
      body: copy.body,
      url: finalUrl,
      imageUrl: image ?? null,
      tag,
      totalCount: targets.length,
    })
    .returning({ id: pushNotifications.id });

  console.log(`Title: ${payload.title}`);
  console.log(`URL: ${payload.url}`);
  console.log(`Image: ${payload.image ?? "(none)"}`);
  console.log(`Tag: ${tag}`);
  console.log(`Sending to ${targets.length} subscription(s)...\n`);

  const result = await sendNotification(targets, payload);

  await db
    .update(pushNotifications)
    .set({
      sentCount: result.sent,
      failedCount: result.failed,
      removedCount: result.removed,
    })
    .where(eq(pushNotifications.id, history.id));

  console.log(
    `\nResult: sent ${result.sent} / failed ${result.failed} / removed ${result.removed} (total ${targets.length}).`,
  );

  if (result.fatalId !== null) {
    console.error(
      `\nSubscription ${result.fatalId} returned ${result.fatalStatus}. Sending aborted.`,
    );
    console.error(
      "Check VAPID_SUBJECT and the public/private VAPID keys. If only this row fails, remove it with --disable <id>.",
    );
    process.exitCode = 1;
    return;
  }

  if (result.sent === 0) {
    console.error("No notification was delivered.");
    process.exitCode = 1;
  }
}

async function runDryRun(options: Options) {
  const origin = siteOrigin();
  const copy = validateCopyOptions(options);
  const destination = validatePushDestination(options.url!, origin);
  const image = validateImageOption(options, origin);
  const previewUrl = withPushUtm(destination.url, PREVIEW_TAG, origin);
  const payload = buildPushPayload({
    ...copy,
    url: previewUrl,
    image,
    tag: PREVIEW_TAG,
    siteOrigin: origin,
  });
  const targets = await targetSubscriptions(options.only);

  console.log("DRY RUN — nothing is written or sent.\n");
  console.log(`Database: ${describeDatabase()}`);
  console.log(`Active subscriptions: ${targets.length}`);
  console.log(`Title: ${payload.title}`);
  console.log(`Body: ${payload.body}`);
  console.log(`URL: ${payload.url}`);
  console.log(`Image: ${payload.image ?? "(none)"}`);
  console.log(`Icon: ${payload.icon}`);
  console.log(`Destination: ${destination.external ? "external (YouTube)" : "site"}`);
  console.log("\nRun the same command with --send only after explicit confirmation.");
}

async function main() {
  const options = parseOptions(process.argv.slice(2));

  if (options.help) {
    console.log(usage());
    return;
  }

  if (options.list) {
    await runList();
    return;
  }
  if (options.history) {
    await runHistory();
    return;
  }
  if (options.disable !== undefined) {
    await runDisable(options.disable);
    return;
  }

  if (options.send) {
    await runSend(options);
    return;
  }

  await runDryRun(options);
}

void main().catch((error) => {
  if (error instanceof PushValidationError) {
    console.error(`Error: ${error.message}`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
