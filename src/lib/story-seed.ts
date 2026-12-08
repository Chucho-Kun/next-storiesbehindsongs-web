/**
 * Valores de un re-seed base de `stories`. El short curado es propiedad de
 * `seed-shorts.ts` desde la SPEC 24: el update nunca toca `short_id`, así que
 * un `scripts/seed.ts` no borra los shorts ya publicados. `shortRange` se
 * conserva.
 */
export function buildStoryUpdate<T extends { shortId?: unknown }>(values: T): Omit<T, "shortId"> {
  const update = { ...values };
  delete update.shortId;
  return update as Omit<T, "shortId">;
}
