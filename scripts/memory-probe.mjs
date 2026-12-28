#!/usr/bin/env node
/**
 * Sonda local de memoria para la build de producción (SPEC 38).
 *
 * Solo hace GET de lectura contra rutas públicas y contra
 * `/api/admin/runtime-metrics/`; nunca llama a endpoints POST ni escribe en la
 * base de datos. Mide RSS/heapUsed antes (tras warm-up) y después de una tanda
 * de requests, y calcula memoria por 1.000 requests y pendiente por hora.
 *
 *   ALBUM_ADMIN_USER=... ALBUM_ADMIN_PASSWORD=... \
 *     npm run mem:probe -- --base-url=http://localhost:3000 --requests=1000
 *
 * Variables/opciones: `--requests`, `--warmup`, `--samples`, `--concurrency`,
 * `--route=/ruta` (repetible), `--json`.
 */
import process from "node:process";
import { pathToFileURL } from "node:url";

export const DEFAULT_ROUTES = [
  "/",
  "/read/guns-n-roses/patience/",
  "/albums/nirvana/nevermind/",
  "/bands/nirvana/",
  "/videos/",
  "/search/?q=love",
];

export const METRICS_PATH = "/api/admin/runtime-metrics/";

const DEFAULTS = {
  baseUrl: "http://localhost:3000",
  requests: 1_000,
  warmup: 200,
  samples: 10,
  concurrency: 4,
  routes: DEFAULT_ROUTES,
  json: false,
};

function positiveInt(value, name, { min = 1 } = {}) {
  if (!/^\d+$/.test(String(value))) {
    throw new Error(`${name} debe ser un entero positivo`);
  }
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isSafeInteger(parsed) || parsed < min) {
    throw new Error(`${name} debe ser >= ${min}`);
  }
  return parsed;
}

export function parseArgs(argv) {
  const options = { ...DEFAULTS, routes: [...DEFAULT_ROUTES] };
  let customRoutes = false;

  for (const arg of argv) {
    if (arg === "--json") {
      options.json = true;
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      options.help = true;
      continue;
    }
    if (arg.startsWith("--route=")) {
      if (!customRoutes) {
        options.routes = [];
        customRoutes = true;
      }
      const route = arg.slice("--route=".length);
      if (!route.startsWith("/")) throw new Error("--route debe empezar con /");
      options.routes.push(route);
      continue;
    }
    if (arg.startsWith("--base-url=")) {
      const url = arg.slice("--base-url=".length).replace(/\/$/, "");
      if (!/^https?:\/\//.test(url)) {
        throw new Error("--base-url debe ser http(s)://...");
      }
      options.baseUrl = url;
      continue;
    }
    if (arg.startsWith("--requests=")) {
      options.requests = positiveInt(arg.slice("--requests=".length), "--requests");
      continue;
    }
    if (arg.startsWith("--warmup=")) {
      options.warmup = positiveInt(arg.slice("--warmup=".length), "--warmup", { min: 0 });
      continue;
    }
    if (arg.startsWith("--samples=")) {
      options.samples = positiveInt(arg.slice("--samples=".length), "--samples");
      continue;
    }
    if (arg.startsWith("--concurrency=")) {
      options.concurrency = positiveInt(
        arg.slice("--concurrency=".length),
        "--concurrency",
      );
      continue;
    }
    throw new Error(`Argumento desconocido: ${arg}`);
  }

  if (options.samples > options.requests) {
    throw new Error("--samples no puede superar --requests");
  }
  if (!options.routes.some((route) => route.startsWith("/"))) {
    throw new Error("Debe indicar al menos una ruta GET");
  }

  return options;
}

export function summarizeSamples(samples) {
  if (!Array.isArray(samples) || samples.length < 2) {
    throw new Error("Se necesitan al menos 2 muestras para calcular el resumen");
  }

  const first = samples[0];
  const last = samples[samples.length - 1];
  const requests = last.requests - first.requests;

  if (requests <= 0) {
    throw new Error("Las muestras no cubren requests medidos");
  }

  const meanTime =
    samples.reduce((sum, sample) => sum + sample.timestampMs, 0) / samples.length;
  const meanRss = samples.reduce((sum, sample) => sum + sample.rss, 0) / samples.length;
  const meanHeap =
    samples.reduce((sum, sample) => sum + sample.heapUsed, 0) / samples.length;

  let covarianceRss = 0;
  let covarianceHeap = 0;
  let varianceTime = 0;

  for (const sample of samples) {
    const dx = sample.timestampMs - meanTime;
    varianceTime += dx * dx;
    covarianceRss += dx * (sample.rss - meanRss);
    covarianceHeap += dx * (sample.heapUsed - meanHeap);
  }

  const rssSlopeBytesPerMs = varianceTime > 0 ? covarianceRss / varianceTime : 0;
  const heapSlopeBytesPerMs = varianceTime > 0 ? covarianceHeap / varianceTime : 0;
  const round = (value) => Math.round(value * 1000) / 1000;

  return {
    samples: samples.length,
    requests,
    rss: {
      first: first.rss,
      last: last.rss,
      delta: last.rss - first.rss,
      per1000Requests: round(((last.rss - first.rss) / requests) * 1_000),
      slopeBytesPerHour: round(rssSlopeBytesPerMs * 3_600_000),
    },
    heapUsed: {
      first: first.heapUsed,
      last: last.heapUsed,
      delta: last.heapUsed - first.heapUsed,
      per1000Requests: round(((last.heapUsed - first.heapUsed) / requests) * 1_000),
      slopeBytesPerHour: round(heapSlopeBytesPerMs * 3_600_000),
    },
    evolution: samples.map((sample) => ({
      requests: sample.requests,
      timestamp: new Date(sample.timestampMs).toISOString(),
      rss: sample.rss,
      heapUsed: sample.heapUsed,
      heapTotal: sample.heapTotal,
    })),
  };
}

function authHeaders(env = process.env) {
  const user = env.ALBUM_ADMIN_USER;
  const password = env.ALBUM_ADMIN_PASSWORD;
  if (!user || !password) {
    throw new Error(
      "Faltan ALBUM_ADMIN_USER y ALBUM_ADMIN_PASSWORD (necesarias para leer /api/admin/runtime-metrics/ en la build local)",
    );
  }
  return {
    authorization: `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}`,
  };
}

export async function fetchMetrics({ baseUrl, headers, fetchImpl = fetch }) {
  const response = await fetchImpl(`${baseUrl}${METRICS_PATH}`, {
    method: "GET",
    headers: { ...headers, "cache-control": "no-store" },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `GET ${METRICS_PATH} respondió ${response.status}: ${text.slice(0, 200)}`,
    );
  }
  const metrics = await response.json();
  const memory = metrics?.memory;
  if (
    !memory ||
    typeof memory.rss !== "number" ||
    typeof memory.heapUsed !== "number"
  ) {
    throw new Error("La respuesta de runtime-metrics no trae memory.rss/heapUsed");
  }
  return metrics;
}

function bytes(value) {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs >= 1_048_576) return `${sign}${(abs / 1_048_576).toFixed(2)} MiB`;
  if (abs >= 1_024) return `${sign}${(abs / 1_024).toFixed(1)} KiB`;
  return `${sign}${abs} B`;
}

export function formatReport(options, base, summary) {
  const hours = options.requests;
  const lines = [
    "mem:probe — Stories Behind Songs (solo GET de lectura)",
    `  Base URL:       ${options.baseUrl}`,
    `  Rutas:          ${options.routes.join(", ")}`,
    `  Warm-up:        ${options.warmup} requests`,
    `  Medición:       ${summary.requests} requests en ${summary.samples - 1} muestras (${hours} total pedidas)`,
    `  RSS:            ${bytes(summary.rss.first)} → ${bytes(summary.rss.last)} (${bytes(summary.rss.delta)}; ${bytes(summary.rss.per1000Requests)}/1.000 req; pendiente ${bytes(summary.rss.slopeBytesPerHour)}/h)`,
    `  heapUsed:       ${bytes(summary.heapUsed.first)} → ${bytes(summary.heapUsed.last)} (${bytes(summary.heapUsed.delta)}; ${bytes(summary.heapUsed.per1000Requests)}/1.000 req; pendiente ${bytes(summary.heapUsed.slopeBytesPerHour)}/h)`,
    `  Baseline:       commit=${base.commit} deployment=${base.deploymentId} node=${base.nodeVersion} pgPool=${JSON.stringify(base.pgPool)}`,
    "  Evolución:",
    ...summary.evolution.map(
      (sample) =>
        `    req=${String(sample.requests).padStart(5)} rss=${bytes(sample.rss)} heapUsed=${bytes(sample.heapUsed)} heapTotal=${bytes(sample.heapTotal)}`,
    ),
  ];
  return lines.join("\n");
}

export async function runProbe(options, { env = process.env, fetchImpl = fetch } = {}) {
  const headers = authHeaders(env);
  const failures = [];

  async function hit(route) {
    try {
      const response = await fetchImpl(`${options.baseUrl}${route}`, {
        method: "GET",
        headers: { "cache-control": "no-cache" },
      });
      // Consumir el cuerpo para liberar el buffer y detectar respuestas sanas.
      await response.arrayBuffer();
      if (response.status >= 500) failures.push(`${route} → ${response.status}`);
    } catch (error) {
      failures.push(`${route} → ${error.message}`);
    }
  }

  async function runBatch(count) {
    let next = 0;
    const workers = Array.from(
      { length: Math.min(options.concurrency, Math.max(count, 1)) },
      async () => {
        while (next < count) {
          const index = next;
          next += 1;
          await hit(options.routes[index % options.routes.length]);
        }
      },
    );
    await Promise.all(workers);
  }

  async function sample(requestCount) {
    const metrics = await fetchMetrics({
      baseUrl: options.baseUrl,
      headers,
      fetchImpl,
    });
    return {
      requests: requestCount,
      timestampMs: Date.now(),
      rss: metrics.memory.rss,
      heapUsed: metrics.memory.heapUsed,
      heapTotal: metrics.memory.heapTotal,
      metrics,
    };
  }

  if (options.warmup > 0) await runBatch(options.warmup);

  const samples = [];
  const base = await sample(0);
  samples.push(base);

  const perSample = Math.floor(options.requests / options.samples);
  let remainder = options.requests - perSample * options.samples;
  let measured = 0;

  for (let i = 0; i < options.samples; i += 1) {
    const count = perSample + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    if (count > 0) {
      await runBatch(count);
      measured += count;
    }
    samples.push(await sample(measured));
  }

  const summary = summarizeSamples(samples);
  return {
    baseUrl: options.baseUrl,
    routes: options.routes,
    warmup: options.warmup,
    failures,
    baseline: {
      commit: base.metrics.commit,
      deploymentId: base.metrics.deploymentId,
      nodeVersion: base.metrics.nodeVersion,
      pgPool: base.metrics.pgPool,
      timestamp: base.metrics.timestamp,
    },
    summary,
  };
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`mem:probe: ${error.message}`);
    process.exitCode = 2;
    return;
  }

  if (options.help) {
    console.log(
      "Uso: npm run mem:probe -- [--base-url=http://localhost:3000] [--requests=1000] [--warmup=200] [--samples=10] [--concurrency=4] [--route=/ruta]... [--json]",
    );
    return;
  }

  try {
    const result = await runProbe(options);
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(formatReport(options, result.baseline, result.summary));
      if (result.failures.length > 0) {
        console.error(`\nFallos (${result.failures.length}):`);
        for (const failure of result.failures.slice(0, 20)) console.error(`  - ${failure}`);
      }
    }
    if (result.failures.length > 0) process.exitCode = 1;
  } catch (error) {
    console.error(`mem:probe: ${error.message}`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  await main();
}
