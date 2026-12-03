import { createHash, timingSafeEqual } from "node:crypto";

/** Credenciales del formulario de álbumes. `null` si falta cualquiera. */
export function adminCredentials(): { user: string; password: string } | null {
  const user = process.env.ALBUM_ADMIN_USER;
  const password = process.env.ALBUM_ADMIN_PASSWORD;
  if (!user || !password) return null;
  return { user, password };
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export type AdminAuthResult = "ok" | "unauthorized" | "unconfigured";

/**
 * Compara en tiempo constante el digest SHA-256 de `user:password` para no
 * filtrar longitud ni prefijos. Si faltan variables devuelve `unconfigured`
 * para que la ruta falle cerrada con 503.
 */
export function isAdminAuthorized(header: string | null): AdminAuthResult {
  const credentials = adminCredentials();
  if (!credentials) return "unconfigured";
  if (!header) return "unauthorized";

  const match = /^Basic\s+(.+)$/i.exec(header.trim());
  if (!match) return "unauthorized";

  let decoded: string;
  try {
    decoded = Buffer.from(match[1], "base64").toString("utf8");
  } catch {
    return "unauthorized";
  }

  const expected = digest(`${credentials.user}:${credentials.password}`);
  const provided = digest(decoded);
  return timingSafeEqual(expected, provided) ? "ok" : "unauthorized";
}
