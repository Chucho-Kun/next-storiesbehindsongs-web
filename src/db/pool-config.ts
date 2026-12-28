import type { PoolConfig } from "pg";

export const DEFAULT_POOL_MAX = 5;
export const DEFAULT_IDLE_TIMEOUT_MS = 10_000;
export const DEFAULT_CONNECTION_TIMEOUT_MS = 10_000;

const MAX_POOL_MAX = 50;
const MAX_TIMEOUT_MS = 10 * 60_000;

export type PoolOverrides = {
  max?: string;
  idleTimeoutMillis?: string;
  connectionTimeoutMillis?: string;
};

export type ExplicitPoolConfig = Pick<
  PoolConfig,
  "connectionString" | "max" | "idleTimeoutMillis" | "connectionTimeoutMillis"
>;

function readBoundedInt(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  if (!/^\d+$/.test(raw.trim())) return fallback;
  const value = Number.parseInt(raw.trim(), 10);
  if (!Number.isSafeInteger(value) || value < min || value > max) return fallback;
  return value;
}

/**
 * Configuración explícita y acotada del pool de `pg`. Las variables de entorno
 * son opcionales; un valor ausente o inválido cae al default sin impedir el
 * arranque. SPEC 38.
 */
export function buildPoolConfig(
  connectionString: string,
  env: Record<string, string | undefined> = process.env,
): ExplicitPoolConfig {
  return {
    connectionString,
    max: readBoundedInt(env.DB_POOL_MAX, DEFAULT_POOL_MAX, 1, MAX_POOL_MAX),
    idleTimeoutMillis: readBoundedInt(
      env.DB_POOL_IDLE_TIMEOUT_MS,
      DEFAULT_IDLE_TIMEOUT_MS,
      1_000,
      MAX_TIMEOUT_MS,
    ),
    connectionTimeoutMillis: readBoundedInt(
      env.DB_POOL_CONNECTION_TIMEOUT_MS,
      DEFAULT_CONNECTION_TIMEOUT_MS,
      1_000,
      MAX_TIMEOUT_MS,
    ),
  };
}
