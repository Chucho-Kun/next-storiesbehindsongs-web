import { isAdminAuthorized } from "./admin-auth";

const NO_STORE = { "Cache-Control": "no-store" };

export type PgPoolStats = {
  totalCount: number;
  idleCount: number;
  waitingCount: number;
} | null;

export type RuntimeMetrics = {
  timestamp: string;
  uptimeSeconds: number;
  nodeVersion: string;
  commit: string;
  deploymentId: string;
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
    arrayBuffers: number;
    heapUsedRatio: number;
  };
  pgPool: PgPoolStats;
};

export type RuntimeMetricsDeps = {
  getPoolStats: () => PgPoolStats;
  now?: () => Date;
  uptime?: () => number;
  memoryUsage?: () => NodeJS.MemoryUsage;
  nodeVersion?: string;
  env?: Record<string, string | undefined>;
};

export function buildRuntimeMetrics(deps: RuntimeMetricsDeps): RuntimeMetrics {
  const now = deps.now?.() ?? new Date();
  const uptime = deps.uptime?.() ?? process.uptime();
  const usage = deps.memoryUsage?.() ?? process.memoryUsage();
  const env = deps.env ?? process.env;
  const heapTotal = usage.heapTotal;
  const heapUsed = usage.heapUsed;
  const heapUsedRatio =
    heapTotal > 0 ? Math.round((heapUsed / heapTotal) * 10_000) / 10_000 : 0;

  let pgPool: PgPoolStats = null;
  try {
    pgPool = deps.getPoolStats();
  } catch {
    pgPool = null;
  }

  return {
    timestamp: now.toISOString(),
    uptimeSeconds: Math.round(uptime * 1000) / 1000,
    nodeVersion: deps.nodeVersion ?? process.version,
    commit: env.RAILWAY_GIT_COMMIT_SHA || "local",
    deploymentId: env.RAILWAY_DEPLOYMENT_ID || "local",
    memory: {
      rss: usage.rss,
      heapTotal,
      heapUsed,
      external: usage.external,
      arrayBuffers: usage.arrayBuffers ?? 0,
      heapUsedRatio,
    },
    pgPool,
  };
}

/**
 * Handler del endpoint admin de métricas. La autenticación se valida también
 * aquí (además del proxy) para que la ruta falle cerrada si se invoca directa.
 */
export function createRuntimeMetricsHandler(deps: RuntimeMetricsDeps) {
  return function GET(request: Request): Response {
    const auth = isAdminAuthorized(request.headers.get("authorization"));

    if (auth === "unconfigured") {
      return new Response("Runtime metrics are not configured.", {
        status: 503,
        headers: NO_STORE,
      });
    }

    if (auth === "unauthorized") {
      return new Response("Authentication required.", {
        status: 401,
        headers: {
          ...NO_STORE,
          "WWW-Authenticate": 'Basic realm="Album admin", charset="UTF-8"',
        },
      });
    }

    return Response.json(buildRuntimeMetrics(deps), {
      status: 200,
      headers: NO_STORE,
    });
  };
}
