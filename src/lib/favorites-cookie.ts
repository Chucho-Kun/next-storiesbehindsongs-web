import {
  COOKIE_NAME,
  FAVORITES_EVENT,
  MAX_AGE_SECONDS,
  canStoreFavorites,
  decodeFavorites,
  encodeFavorites,
  type Favorite,
} from "./favorites";

// Los componentes cliente importan el evento desde este módulo de cookie.
export { FAVORITES_EVENT };

export type WriteFavoritesResult =
  | { ok: true }
  | { ok: false; reason: "full" | "blocked" };

let cachedRaw: string | null | undefined;
let cachedFavorites: Favorite[] = [];

function readRawCookie(name: string): string | null {
  if (typeof document === "undefined") return null;

  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${name}=([^;]*)`),
  );
  return match ? match[1] : null;
}

function cookieAttributes(): string {
  const secure =
    typeof window !== "undefined" &&
    window.location.protocol === "https:"
      ? "; Secure"
      : "";

  return `; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

function notifyFavoritesChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(FAVORITES_EVENT));
}

export function readFavorites(): Favorite[] {
  const raw = readRawCookie(COOKIE_NAME);
  if (raw === cachedRaw) return cachedFavorites;

  cachedRaw = raw;
  if (!raw) {
    cachedFavorites = [];
    return cachedFavorites;
  }

  try {
    cachedFavorites = decodeFavorites(decodeURIComponent(raw));
  } catch {
    cachedFavorites = [];
  }

  return cachedFavorites;
}

export function writeFavorites(items: Favorite[]): WriteFavoritesResult {
  if (typeof document === "undefined") {
    return { ok: false, reason: "blocked" };
  }

  try {
    if (items.length === 0) {
      document.cookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
      const cleared = readRawCookie(COOKIE_NAME);
      if (cleared !== null && cleared !== "") {
        return { ok: false, reason: "blocked" };
      }
      notifyFavoritesChanged();
      return { ok: true };
    }

    if (!canStoreFavorites(items)) {
      return { ok: false, reason: "full" };
    }

    const value = encodeURIComponent(encodeFavorites(items));
    document.cookie = `${COOKIE_NAME}=${value}${cookieAttributes()}`;

    if (readRawCookie(COOKIE_NAME) !== value) {
      return { ok: false, reason: "blocked" };
    }

    notifyFavoritesChanged();
    return { ok: true };
  } catch {
    return { ok: false, reason: "blocked" };
  }
}
