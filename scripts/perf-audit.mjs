#!/usr/bin/env node
/**
 * Auditoría de rendimiento de la SPEC 22.
 *
 * Mide cada ruta con Lighthouse 12 en móvil simulado, toma la mediana de 3
 * corridas y falla (exit 1) si una ruta supera el presupuesto. Por defecto mide
 * producción; usa `--base-url=http://localhost:3000` para medir en local.
 *
 *   npm run perf:audit
 *   npm run perf:audit -- --base-url=http://localhost:3000 --runs=1
 *   npm run perf:audit -- --only=patience --json
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** 1,2 MiB en bytes; el presupuesto de peso de la SPEC 22. */
const ONE_POINT_TWO_MIB = 1_228_800;

export const PERF_BUDGET = [
  {
    route: "/read/guns-n-roses/patience/",
    performance: 75,
    lcp: 2_500,
    tbt: 300,
    cls: 0.05,
    weight: ONE_POINT_TWO_MIB,
    requests: 45,
  },
  {
    route: "/",
    performance: 85,
    lcp: 2_000,
    tbt: 400,
    cls: 0.05,
    weight: ONE_POINT_TWO_MIB,
    requests: 80,
  },
];

const METRICS = ["performance", "lcp", "tbt", "cls", "weight", "requests"];

const LABELS = {
  performance: "Performance",
  lcp: "LCP",
  tbt: "TBT",
  cls: "CLS",
  weight: "Peso",
  requests: "Peticiones",
};

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

export function medianOfRuns(runs, metric) {
  const values = runs.map((run) => run[metric]);
  if (values.some((value) => value == null)) return null;
  return median(values);
}

export function unwrapLighthouseReport(report) {
  return report?.lighthouseResult ?? report;
}

export function summarize(lighthouseResult) {
  const numeric = (auditId) => {
    const value = lighthouseResult?.audits?.[auditId]?.numericValue;
    return typeof value === "number" ? value : null;
  };
  const rawScore = lighthouseResult?.categories?.performance?.score;

  return {
    performance: typeof rawScore === "number" ? Math.round(rawScore * 100) : null,
    lcp: numeric("largest-contentful-paint"),
    tbt: numeric("total-blocking-time"),
    cls: numeric("cumulative-layout-shift"),
    weight: numeric("total-byte-weight"),
    requests: lighthouseResult?.audits?.["network-requests"]?.details?.items?.length ?? null,
  };
}

export function evaluateBudget(summary, budget) {
  const failures = [];

  if (summary.performance == null || summary.performance < budget.performance) {
    failures.push({
      metric: "performance",
      actual: summary.performance,
      limit: budget.performance,
      rule: ">=",
      missing: summary.performance == null,
    });
  }

  for (const metric of METRICS.filter((name) => name !== "performance")) {
    if (summary[metric] == null || summary[metric] > budget[metric]) {
      failures.push({
        metric,
        actual: summary[metric],
        limit: budget[metric],
        rule: "<=",
        missing: summary[metric] == null,
      });
    }
  }

  return { ok: failures.length === 0, failures };
}

function formatValue(metric, value) {
  if (value == null) return "sin datos";
  if (metric === "weight") return `${(value / 1_048_576).toFixed(2)} MiB`;
  if (metric === "lcp" || metric === "tbt") return `${Math.round(value)} ms`;
  if (metric === "cls") return value.toFixed(3);
  return String(Math.round(value));
}

function runLighthouse(url, outputPath) {
  const result = spawnSync(
    "npx",
    [
      "--yes",
      "lighthouse@12",
      url,
      "--quiet",
      "--output=json",
      `--output-path=${outputPath}`,
      "--only-categories=performance",
      "--form-factor=mobile",
      "--screenEmulation.mobile=true",
      "--throttling-method=simulate",
      "--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage",
    ],
    { encoding: "utf8", timeout: 300_000 },
  );

  if (result.error) {
    throw new Error(`No se pudo ejecutar Lighthouse: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(
      `Lighthouse terminó con código ${result.status}.\n${result.stderr || result.stdout || ""}`.trim(),
    );
  }

  return unwrapLighthouseReport(JSON.parse(readFileSync(outputPath, "utf8")));
}

function parseArgs(argv) {
  const options = {
    baseUrl: "https://storiesbehindsongs.com",
    runs: 3,
    only: null,
    json: false,
  };

  for (const arg of argv) {
    if (arg === "--json") options.json = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg.startsWith("--base-url=")) options.baseUrl = arg.slice("--base-url=".length);
    else if (arg.startsWith("--runs=")) options.runs = Number(arg.slice("--runs=".length));
    else if (arg.startsWith("--only=")) options.only = arg.slice("--only=".length);
    else throw new Error(`Argumento desconocido: ${arg}`);
  }

  if (!Number.isInteger(options.runs) || options.runs < 1) {
    throw new Error("--runs debe ser un entero mayor o igual que 1");
  }

  return options;
}

function printHelp() {
  console.log(`Uso: npm run perf:audit -- [opciones]

  --base-url=<url>  Origen a medir (por defecto https://storiesbehindsongs.com)
  --runs=<n>        Corridas por ruta; se usa la mediana (por defecto 3)
  --only=<texto>    Filtra las rutas que contienen el texto
  --json            Imprime el resultado completo en JSON
  --help            Muestra esta ayuda

Falla con código 1 si una ruta supera el presupuesto y con 2 si Lighthouse no
puede ejecutarse (falta Chrome, red o argumentos).`);
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }

  if (options.help) {
    printHelp();
    return;
  }

  const origin = options.baseUrl.replace(/\/+$/, "");
  const budgets = options.only
    ? PERF_BUDGET.filter((budget) => budget.route.includes(options.only))
    : PERF_BUDGET;

  if (budgets.length === 0) {
    console.error(`Ninguna ruta coincide con --only=${options.only}`);
    process.exit(2);
  }

  (options.json ? console.error : console.log)(
    `Midiendo ${budgets.length} ruta(s) en ${origin} · ${options.runs} corrida(s) · móvil simulado`,
  );

  const tempDir = mkdtempSync(join(tmpdir(), "sbs-perf-"));
  const log = options.json ? (...args) => console.error(...args) : (...args) => console.log(...args);
  const report = [];

  try {
    let failed = false;

    for (const budget of budgets) {
      const url = `${origin}${budget.route}`;
      const runs = [];

      for (let run = 1; run <= options.runs; run += 1) {
        const outputPath = join(tempDir, `${budget.route.replace(/[^\w]+/g, "_")}-${run}.json`);
        (options.json ? process.stderr : process.stdout).write(
          `  ${budget.route} · corrida ${run}/${options.runs} … `,
        );
        const lighthouseResult = runLighthouse(url, outputPath);
        runs.push(summarize(lighthouseResult));
        log("ok");
      }

      const summary = Object.fromEntries(
        METRICS.map((metric) => [metric, medianOfRuns(runs, metric)]),
      );
      const result = evaluateBudget(summary, budget);

      log(`\n${budget.route}`);
      for (const metric of METRICS) {
        log(
          `  ${LABELS[metric].padEnd(12, " ")} ${formatValue(metric, summary[metric]).padStart(12, " ")}` +
            `  (límite ${formatValue(metric, budget[metric])})`,
        );
      }

      if (result.ok) {
        log("  ✓ dentro del presupuesto\n");
      } else {
        failed = true;
        for (const failure of result.failures) {
          log(
            `  ✗ ${LABELS[failure.metric]}: ${formatValue(failure.metric, failure.actual)} ` +
              `${failure.missing ? "sin dato" : "no cumple"} ${failure.rule} ` +
              `${formatValue(failure.metric, failure.limit)}`,
          );
        }
        log("");
      }

      report.push({ route: budget.route, url, runs, summary, ...result });
    }

    if (options.json) console.log(JSON.stringify(report, null, 2));
    process.exitCode = failed ? 1 : 0;
  } catch (error) {
    console.error(`\nAuditoría interrumpida: ${error.message}`);
    process.exitCode = 2;
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
