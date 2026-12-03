/**
 * Drizzle envuelve los errores del driver en `DrizzleQueryError` y deja el
 * original en `cause`, sin copiar `code`. Por eso se recorre la cadena.
 */
export function isUniqueViolation(error: unknown): boolean {
  let current = error;
  for (let depth = 0; depth < 5; depth++) {
    if (typeof current !== "object" || current === null) return false;
    if ((current as { code?: unknown }).code === "23505") return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}
