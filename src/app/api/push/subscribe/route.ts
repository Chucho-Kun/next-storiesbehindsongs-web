import { count, eq, isNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { SITE_URL } from "@/lib/analytics";
import {
  PUSH_MAX_ACTIVE_SUBSCRIPTIONS,
  PUSH_REQUEST_HEADER,
  PushValidationError,
  validatePushEndpoint,
  validatePushSubscription,
} from "@/lib/push";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 4 * 1024;
const NO_STORE = { "Cache-Control": "no-store" };

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

function noContent() {
  return new NextResponse(null, { status: 204, headers: NO_STORE });
}

/**
 * Anti-CSRF del mismo patrón que el admin: un formulario cross-site no puede
 * fijar `x-push-request`. Sin `Origin` se acepta para el
 * `pushsubscriptionchange` del service worker y las pruebas.
 */
function hasPushRequestHeader(request: NextRequest): boolean {
  return request.headers.get(PUSH_REQUEST_HEADER) === "1";
}

function hasAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const allowed = new Set<string>();
  try {
    allowed.add(new URL(SITE_URL).origin);
  } catch {
    // Una variable mal formada no habilita ningún origen.
  }
  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    // Sin origen de petición solo queda NEXT_PUBLIC_SITE_URL.
  }

  return allowed.has(origin);
}

function isJson(request: NextRequest): boolean {
  const contentType = request.headers.get("content-type") ?? "";
  return contentType.toLowerCase().includes("application/json");
}

async function readJson(request: NextRequest): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BODY_BYTES) {
    throw new PushValidationError("Body is too large.");
  }

  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
    throw new PushValidationError("Body is too large.");
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new PushValidationError("Body is not valid JSON.");
  }
}

export async function POST(request: NextRequest) {
  if (!hasPushRequestHeader(request)) {
    return fail(403, "Missing push request header.");
  }
  if (!hasAllowedOrigin(request)) {
    return fail(403, "Origin is not allowed.");
  }
  if (!isJson(request)) {
    return fail(400, "Content-Type must be application/json.");
  }

  let payload;
  try {
    const body = await readJson(request);
    payload = validatePushSubscription(body);
  } catch (error) {
    if (error instanceof PushValidationError) {
      return fail(400, error.message);
    }
    console.error("Failed to read push subscription", error);
    return fail(500, "Internal error");
  }

  try {
    const existing = await db
      .select({ id: pushSubscriptions.id, disabledAt: pushSubscriptions.disabledAt })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.endpoint, payload.endpoint))
      .limit(1);

    const becomesActive = !existing[0] || existing[0].disabledAt !== null;

    if (becomesActive) {
      const [active] = await db
        .select({ value: count() })
        .from(pushSubscriptions)
        .where(isNull(pushSubscriptions.disabledAt));

      if (Number(active?.value ?? 0) >= PUSH_MAX_ACTIVE_SUBSCRIPTIONS) {
        return fail(503, "Too many active subscriptions.");
      }
    }

    await db
      .insert(pushSubscriptions)
      .values({
        endpoint: payload.endpoint,
        p256dh: payload.keys.p256dh,
        auth: payload.keys.auth,
      })
      .onConflictDoUpdate({
        target: pushSubscriptions.endpoint,
        set: {
          p256dh: payload.keys.p256dh,
          auth: payload.keys.auth,
          updatedAt: new Date(),
          disabledAt: null,
          failureCount: 0,
        },
      });

    return noContent();
  } catch (error) {
    console.error("Failed to save push subscription", error);
    return fail(500, "Internal error");
  }
}

export async function DELETE(request: NextRequest) {
  if (!isJson(request)) {
    return fail(400, "Content-Type must be application/json.");
  }

  let endpoint: string;
  try {
    const body = await readJson(request);
    if (typeof body !== "object" || body === null) {
      throw new PushValidationError("Endpoint is required.");
    }
    const raw = (body as { endpoint?: unknown }).endpoint;
    if (typeof raw !== "string") {
      throw new PushValidationError("Endpoint is required.");
    }
    endpoint = validatePushEndpoint(raw);
  } catch (error) {
    if (error instanceof PushValidationError) {
      return fail(400, error.message);
    }
    console.error("Failed to read push unsubscribe", error);
    return fail(500, "Internal error");
  }

  try {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
    return noContent();
  } catch (error) {
    console.error("Failed to delete push subscription", error);
    return fail(500, "Internal error");
  }
}
