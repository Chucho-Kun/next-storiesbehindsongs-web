/**
 * Reglas puras de Web Push de la SPEC 26. Las usan el endpoint de
 * suscripciones, el service worker (a través del payload) y el comando
 * `npm run push:send`. No dependen de la base de datos ni del entorno.
 */

export const PUSH_ENDPOINT_MAX_LENGTH = 512;
export const PUSH_MAX_ACTIVE_SUBSCRIPTIONS = 5_000;
export const PUSH_REQUEST_HEADER = "x-push-request";
export const PUSH_TAG_PREFIX = "sbs-";
export const PUSH_ICON_PATH = "/icons/icon-192.png";

/**
 * Servicios push de los navegadores. El endpoint lo elige el navegador, pero
 * el servidor no debe poder enviar a un host arbitrario (SSRF).
 */
export const PUSH_SERVICE_HOSTS = [
  "fcm.googleapis.com",
  "android.googleapis.com",
  "push.services.mozilla.com",
  "notify.windows.com",
  "push.apple.com",
] as const;

export type PushSubscriptionPayload = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

export type PushDestination = {
  /** URL absoluta ya normalizada. */
  url: string;
  /** `true` cuando el destino sale del sitio (YouTube). */
  external: boolean;
};

export type PushPayload = {
  title: string;
  body: string;
  url: string;
  image?: string;
  icon: string;
  tag: string;
};

export type PushResponseClass = "success" | "remove" | "retry" | "fatal";

export class PushValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PushValidationError";
  }
}

export function normalizeSiteOrigin(siteUrl: string): string {
  try {
    return new URL(siteUrl).origin;
  } catch {
    throw new PushValidationError("Site origin is not a valid URL.");
  }
}

/** Lista de hosts permitidos, comparada por sufijo con límite de punto. */
export function isAllowedPushEndpointHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return PUSH_SERVICE_HOSTS.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`),
  );
}

/** YouTube y sus subdominios (`m.`, `music.`, `www.`). */
export function isYouTubeHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "youtube.com" ||
    host.endsWith(".youtube.com") ||
    host === "youtu.be" ||
    host.endsWith(".youtu.be")
  );
}

/**
 * Acepta una ruta absoluta del sitio o una URL `https:` del mismo origen o de
 * YouTube. Rechaza `javascript:`, `data:`, `//host`, credenciales y `http:`.
 */
export function validatePushDestination(
  rawValue: string,
  siteOrigin: string,
): PushDestination {
  const value = rawValue.trim();
  if (!value) {
    throw new PushValidationError("Destination URL is required.");
  }
  if (value.startsWith("//")) {
    throw new PushValidationError("Protocol-relative URLs are not allowed.");
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new PushValidationError("Destination URL is not valid.");
    }

    if (url.protocol !== "https:") {
      throw new PushValidationError("Destination URL must use https.");
    }
    if (url.username || url.password) {
      throw new PushValidationError("Destination URL cannot contain credentials.");
    }

    if (url.origin === siteOrigin) {
      return { url: url.href, external: false };
    }
    if (isYouTubeHost(url.hostname)) {
      return { url: url.href, external: true };
    }

    throw new PushValidationError(
      "Destination must be the site or a YouTube URL.",
    );
  }

  if (!value.startsWith("/")) {
    throw new PushValidationError(
      "Destination must be an absolute path or an https URL.",
    );
  }

  const url = new URL(value, siteOrigin);
  if (url.origin !== siteOrigin || url.username || url.password) {
    throw new PushValidationError("Destination URL is not valid.");
  }

  return { url: url.href, external: false };
}

/**
 * Acepta una ruta del sitio (`/covers/...`, `/bands/...`) o una URL `https:`.
 * Cualquier otro esquema, incluido `http:`, se rechaza.
 */
export function validatePushImage(rawValue: string, siteOrigin: string): string {
  const value = rawValue.trim();
  if (!value) {
    throw new PushValidationError("Image URL is required.");
  }
  if (value.startsWith("//")) {
    throw new PushValidationError("Protocol-relative image URLs are not allowed.");
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new PushValidationError("Image URL is not valid.");
    }
    if (url.protocol !== "https:") {
      throw new PushValidationError("Image URL must use https.");
    }
    if (url.username || url.password) {
      throw new PushValidationError("Image URL cannot contain credentials.");
    }
    return url.href;
  }

  if (!value.startsWith("/")) {
    throw new PushValidationError(
      "Image must be an absolute path or an https URL.",
    );
  }

  const url = new URL(value, siteOrigin);
  if (url.origin !== siteOrigin) {
    throw new PushValidationError("Image URL is not valid.");
  }

  return url.href;
}

/** Añade UTM de push conservando query y hash. No toca una URL con UTM. */
export function withPushUtm(
  rawUrl: string,
  tag: string,
  siteOrigin: string,
): string {
  const url = new URL(rawUrl, siteOrigin);
  if (url.searchParams.has("utm_source")) {
    return rawUrl;
  }

  url.searchParams.set("utm_source", "push");
  url.searchParams.set("utm_medium", "notification");
  url.searchParams.set("utm_campaign", "manual");
  url.searchParams.set("utm_content", tag);

  return url.toString();
}

export function buildPushPayload(options: {
  title: string;
  body: string;
  url: string;
  image?: string;
  tag: string;
  siteOrigin: string;
}): PushPayload {
  return {
    title: options.title,
    body: options.body,
    url: options.url,
    ...(options.image ? { image: options.image } : {}),
    icon: new URL(PUSH_ICON_PATH, options.siteOrigin).href,
    tag: options.tag,
  };
}

export function validatePushCopy(title: string, body: string): {
  title: string;
  body: string;
} {
  const cleanTitle = title.trim();
  const cleanBody = body.trim();

  if (!cleanTitle) {
    throw new PushValidationError("Title is required.");
  }
  if (cleanTitle.length > 80) {
    throw new PushValidationError("Title must be 80 characters or fewer.");
  }
  if (/[\r\n]/.test(cleanTitle)) {
    throw new PushValidationError("Title cannot contain line breaks.");
  }

  if (!cleanBody) {
    throw new PushValidationError("Body is required.");
  }
  if (cleanBody.length > 200) {
    throw new PushValidationError("Body must be 200 characters or fewer.");
  }
  if (/[\r\n]/.test(cleanBody)) {
    throw new PushValidationError("Body cannot contain line breaks.");
  }

  return { title: cleanTitle, body: cleanBody };
}

/** Etiqueta pública del envío: `sbs-` + 8 caracteres hex. */
export function createPushTag(
  randomUUID: () => string = () => crypto.randomUUID(),
): string {
  const hex = randomUUID().replace(/-/g, "").slice(0, 8).toLowerCase();
  if (!/^[0-9a-f]{8}$/.test(hex)) {
    throw new PushValidationError("Could not generate a push tag.");
  }
  return `${PUSH_TAG_PREFIX}${hex}`;
}

function decodeBase64UrlLength(value: string): number | null {
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(value)) return null;

  try {
    const normalized = value.replace(/=+$/, "");
    return Buffer.from(normalized, "base64url").length;
  } catch {
    return null;
  }
}

export function validatePushEndpoint(rawValue: string): string {
  const value = rawValue.trim();
  if (!value) {
    throw new PushValidationError("Endpoint is required.");
  }
  if (value.length > PUSH_ENDPOINT_MAX_LENGTH) {
    throw new PushValidationError("Endpoint is too long.");
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new PushValidationError("Endpoint is not a valid URL.");
  }

  if (url.protocol !== "https:") {
    throw new PushValidationError("Endpoint must use https.");
  }
  if (url.username || url.password) {
    throw new PushValidationError("Endpoint cannot contain credentials.");
  }
  if (url.hash) {
    throw new PushValidationError("Endpoint cannot contain a fragment.");
  }
  if (!isAllowedPushEndpointHost(url.hostname)) {
    throw new PushValidationError("Endpoint host is not an allowed push service.");
  }

  return url.href;
}

export function validatePushSubscription(
  body: unknown,
): PushSubscriptionPayload {
  if (typeof body !== "object" || body === null) {
    throw new PushValidationError("Subscription payload is required.");
  }

  const { endpoint, keys } = body as {
    endpoint?: unknown;
    keys?: { p256dh?: unknown; auth?: unknown } | null;
  };

  if (typeof endpoint !== "string") {
    throw new PushValidationError("Endpoint is required.");
  }

  const normalizedEndpoint = validatePushEndpoint(endpoint);

  if (typeof keys !== "object" || keys === null) {
    throw new PushValidationError("Subscription keys are required.");
  }

  if (typeof keys.p256dh !== "string" || typeof keys.auth !== "string") {
    throw new PushValidationError("Subscription keys are required.");
  }

  const p256dhLength = decodeBase64UrlLength(keys.p256dh);
  if (p256dhLength !== 65) {
    throw new PushValidationError("p256dh must decode to 65 bytes.");
  }

  const authLength = decodeBase64UrlLength(keys.auth);
  if (authLength !== 16) {
    throw new PushValidationError("auth must decode to 16 bytes.");
  }

  return {
    endpoint: normalizedEndpoint,
    keys: { p256dh: keys.p256dh, auth: keys.auth },
  };
}

export function classifyPushStatus(statusCode: number): PushResponseClass {
  if (statusCode >= 200 && statusCode <= 299) return "success";
  if (statusCode === 404 || statusCode === 410) return "remove";
  if (statusCode === 429 || statusCode >= 500) return "retry";
  return "fatal";
}

/** Servicio inferido del host del endpoint; no se guarda en la base. */
export function inferPushService(endpoint: string): string {
  let host: string;
  try {
    host = new URL(endpoint).hostname.toLowerCase();
  } catch {
    return "Unknown";
  }

  if (host.endsWith("fcm.googleapis.com") || host.endsWith("android.googleapis.com")) {
    return "FCM";
  }
  if (host.endsWith("push.services.mozilla.com")) return "Mozilla";
  if (host.endsWith("notify.windows.com")) return "WNS";
  if (host.endsWith("push.apple.com")) return "Apple";
  return "Unknown";
}
