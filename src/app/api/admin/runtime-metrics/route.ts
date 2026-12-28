import { pool } from "@/db";
import { createRuntimeMetricsHandler } from "@/lib/runtime-metrics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handler = createRuntimeMetricsHandler({
  getPoolStats: () => ({
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
  }),
});

export function GET(request: Request): Response {
  return handler(request);
}
