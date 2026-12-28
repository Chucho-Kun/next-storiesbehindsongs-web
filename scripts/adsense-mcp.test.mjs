import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SITE_DOMAIN,
  applyDomainIsolation,
  buildReportQuery,
  normalizeAccountId,
  normalizeReport,
  parseDotEnv,
  resolveConfig,
} from "./adsense-common.mjs";
import { PROTOCOL_VERSION, SERVER_INFO, TOOLS, handleMessage } from "./adsense-mcp.mjs";

const baseConfig = {
  clientId: "client-id.apps.googleusercontent.com",
  clientSecret: "secret-de-prueba",
  accountId: "pub-1429265610923949",
  tokenPath: "/tmp/sbs-adsense-token-inexistente.json",
  siteDomain: SITE_DOMAIN,
  currencyCode: "MXN",
  languageCode: "es",
  reportingTimeZone: "ACCOUNT_TIME_ZONE",
};

test("parsea .env con comentarios, comillas y valores con igual", () => {
  const parsed = parseDotEnv(`
# comentario
ADSENSE_OAUTH_CLIENT_ID="abc.apps.googleusercontent.com"
ADSENSE_OAUTH_CLIENT_SECRET='valor-de-prueba'
ADSENSE_ACCOUNT_ID=pub-1429265610923949 # inline
ADSENSE_SITE_DOMAIN=storiesbehindsongs.com
`);
  assert.equal(parsed.ADSENSE_OAUTH_CLIENT_ID, "abc.apps.googleusercontent.com");
  assert.equal(parsed.ADSENSE_OAUTH_CLIENT_SECRET, "valor-de-prueba");
  assert.equal(parsed.ADSENSE_ACCOUNT_ID, "pub-1429265610923949");
  assert.equal(parsed.ADSENSE_SITE_DOMAIN, "storiesbehindsongs.com");
});

test("resuelve la configuración sin sobrescribir variables de entorno", () => {
  const config = resolveConfig(
    {
      ADSENSE_ENV_FILE: "/ruta/que/no/existe/.env",
      ADSENSE_OAUTH_CLIENT_ID: "id",
      ADSENSE_OAUTH_CLIENT_SECRET: "secret",
      ADSENSE_ACCOUNT_ID: "accounts/pub-1429265610923949",
      ADSENSE_REFRESH_TOKEN_PATH: "~/sbs-adsense-oauth.json",
      ADSENSE_SITE_DOMAIN: "storiesbehindsongs.com",
    },
    "/tmp",
  );
  assert.equal(config.accountId, "pub-1429265610923949");
  assert.equal(config.tokenPath.endsWith("/sbs-adsense-oauth.json"), true);
  assert.equal(config.tokenPath.includes("viajabus"), false);
  assert.equal(config.currencyCode, "MXN");
  assert.equal(config.siteDomain, "storiesbehindsongs.com");
  assert.equal(normalizeAccountId("accounts/pub-1"), "pub-1");
});

test("SITE_DOMAIN por defecto es storiesbehindsongs.com y se configura con ADSENSE_SITE_DOMAIN", () => {
  assert.equal(SITE_DOMAIN, "storiesbehindsongs.com");
  const defaultConfig = resolveConfig({ ADSENSE_ENV_FILE: "/no/existe/.env" }, "/tmp");
  assert.equal(defaultConfig.siteDomain, "storiesbehindsongs.com");
  assert.equal(defaultConfig.tokenPath.endsWith("/.config/gcloud/sbs-adsense-oauth.json"), true);
  const custom = resolveConfig(
    {
      ADSENSE_ENV_FILE: "/no/existe/.env",
      ADSENSE_SITE_DOMAIN: "https://StoriesBehindSongs.com/",
    },
    "/tmp",
  );
  assert.equal(custom.siteDomain, "storiesbehindsongs.com");
});

test("run_report inyecta DOMAIN_NAME==storiesbehindsongs.com si el llamador no lo incluye", () => {
  const { accountId, params, filters, domainFilterInjected, siteDomain } = buildReportQuery(
    {
      start_date: "2026-12-26",
      end_date: "2026-12-27",
      dimensions: ["DATE", "AD_UNIT_NAME"],
      metrics: ["ESTIMATED_EARNINGS", "IMPRESSIONS", "CLICKS"],
      filters: ["AD_UNIT_NAME==sbs-in-article"],
    },
    baseConfig,
  );
  assert.equal(accountId, "pub-1429265610923949");
  assert.equal(siteDomain, "storiesbehindsongs.com");
  assert.equal(domainFilterInjected, true);
  const map = Object.fromEntries(params.filter(([key]) => !["dimensions", "metrics"].includes(key)));
  assert.equal(map["startDate.year"], "2026");
  assert.equal(map["startDate.month"], "12");
  assert.equal(map["startDate.day"], "26");
  assert.equal(map["endDate.day"], "27");
  assert.equal(map.dateRange, "CUSTOM");
  assert.equal(map.reportingTimeZone, "ACCOUNT_TIME_ZONE");
  assert.deepEqual(params.filter(([key]) => key === "dimensions").map(([, v]) => v), [
    "DATE",
    "AD_UNIT_NAME",
  ]);
  assert.deepEqual(params.filter(([key]) => key === "metrics").map(([, v]) => v), [
    "ESTIMATED_EARNINGS",
    "IMPRESSIONS",
    "CLICKS",
  ]);
  assert.equal(params.filter(([key]) => key === "filters").length, 2);
  assert.deepEqual(filters, [
    "AD_UNIT_NAME==sbs-in-article",
    "DOMAIN_NAME==storiesbehindsongs.com",
  ]);
});

test("run_report no duplica el filtro de dominio si ya es el dominio del sitio", () => {
  const { params, domainFilterInjected } = buildReportQuery(
    {
      start_date: "2026-12-21",
      end_date: "2026-12-27",
      dimensions: ["AD_UNIT_NAME"],
      metrics: ["IMPRESSIONS", "ESTIMATED_EARNINGS"],
      filters: ["DOMAIN_NAME==storiesbehindsongs.com", "AD_UNIT_NAME==sbs-home"],
    },
    baseConfig,
  );
  assert.equal(domainFilterInjected, false);
  assert.equal(params.filter(([key]) => key === "filters").length, 2);
  assert.equal(
    params.filter(([key]) => key === "filters").filter(([, v]) => v.startsWith("DOMAIN_NAME==")).length,
    1,
  );
});

test("run_report rechaza filtros o dominios de otro sitio de la cuenta multisitio", () => {
  const args = {
    start_date: "2026-12-21",
    end_date: "2026-12-27",
    dimensions: ["DATE"],
    metrics: ["IMPRESSIONS"],
  };
  assert.throws(
    () => buildReportQuery({ ...args, filters: ["DOMAIN_NAME==viajabus.com.mx"] }, baseConfig),
    /Aislamiento de dominio:.*viajabus\.com\.mx.*storiesbehindsongs\.com/s,
  );
  assert.throws(
    () =>
      buildReportQuery(
        { ...args, filters: ["PAGE_URL=@viajabus.com.mx/guias"] },
        baseConfig,
      ),
    /Aislamiento de dominio:.*viajabus\.com\.mx/s,
  );
  assert.throws(
    () =>
      buildReportQuery(
        { ...args, filters: ["OWNED_SITE_DOMAIN_NAME==omexvip.com.mx"] },
        baseConfig,
      ),
    /Aislamiento de dominio/,
  );
  assert.throws(
    () => buildReportQuery({ ...args, filters: ["COUNTRY_NAME==United States", "viajabus.com.mx"] }, baseConfig),
    /Aislamiento de dominio/,
  );
});

test("allow_other_domains=true solo se acepta de forma explícita y documentada", () => {
  const args = {
    start_date: "2026-12-21",
    end_date: "2026-12-27",
    dimensions: ["DATE"],
    metrics: ["IMPRESSIONS"],
    filters: ["DOMAIN_NAME==viajabus.com.mx"],
  };
  assert.throws(
    () => buildReportQuery({ ...args, allow_other_domains: "true" }, baseConfig),
    /Aislamiento de dominio/,
  );
  assert.throws(() => buildReportQuery(args, baseConfig), /Aislamiento de dominio/);

  const explicit = buildReportQuery({ ...args, allow_other_domains: true }, baseConfig);
  assert.equal(explicit.allowOtherDomains, true);
  assert.equal(explicit.domainFilterInjected, false);
  assert.deepEqual(explicit.filters, ["DOMAIN_NAME==viajabus.com.mx"]);

  const accountWide = buildReportQuery(
    { ...args, filters: [], allow_other_domains: true },
    baseConfig,
  );
  assert.deepEqual(accountWide.filters, []);
});

test("applyDomainIsolation respeta ADSENSE_SITE_DOMAIN configurable y subdominios propios", () => {
  const custom = applyDomainIsolation([], { siteDomain: "example.org" });
  assert.deepEqual(custom.filters, ["DOMAIN_NAME==example.org"]);
  const ownSubdomain = applyDomainIsolation(["PAGE_URL=@www.example.org/a"], {
    siteDomain: "example.org",
  });
  assert.deepEqual(ownSubdomain.filters, [
    "PAGE_URL=@www.example.org/a",
    "DOMAIN_NAME==example.org",
  ]);
});

test("rechaza fechas inválidas, rangos invertidos y reportes sin métricas", () => {
  assert.throws(
    () =>
      buildReportQuery(
        { start_date: "2026-02-30", end_date: "2026-03-01", metrics: ["CLICKS"] },
        baseConfig,
      ),
    /no es una fecha válida/,
  );
  assert.throws(
    () =>
      buildReportQuery(
        { start_date: "2026-12-27", end_date: "2026-12-26", metrics: ["CLICKS"] },
        baseConfig,
      ),
    /anterior/,
  );
  assert.throws(
    () =>
      buildReportQuery({ start_date: "2026-12-26", end_date: "2026-12-27", metrics: [] }, baseConfig),
    /metrics/,
  );
});

test("normaliza filas con nombres de columna y tipos numéricos", () => {
  const result = normalizeReport({
    headers: [
      { name: "DATE", type: "DIMENSION" },
      { name: "ESTIMATED_EARNINGS", type: "METRIC_CURRENCY", currencyCode: "MXN" },
      { name: "IMPRESSIONS", type: "METRIC_TALLY" },
    ],
    rows: [
      {
        cells: [{ value: "2026-12-26" }, { value: "0.012251" }, { value: "4" }],
      },
    ],
    totals: {
      cells: [{ value: "" }, { value: "0.012251" }, { value: "4" }],
    },
    totalMatchedRows: "1",
    warnings: ["aviso"],
  });
  assert.deepEqual(result.headers[1], {
    name: "ESTIMATED_EARNINGS",
    type: "METRIC_CURRENCY",
    currencyCode: "MXN",
  });
  assert.deepEqual(result.rows[0], {
    DATE: "2026-12-26",
    ESTIMATED_EARNINGS: 0.012251,
    IMPRESSIONS: 4,
  });
  assert.deepEqual(result.totals, {
    DATE: null,
    ESTIMATED_EARNINGS: 0.012251,
    IMPRESSIONS: 4,
  });
  assert.equal(result.totalMatchedRows, 1);
  assert.deepEqual(result.warnings, ["aviso"]);
});

test("initialize y tools/list responden sin red ni token", () => {
  const init = handleMessage(
    {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: { name: "test", version: "1" },
      },
    },
    baseConfig,
  );
  assert.equal(init.result.protocolVersion, PROTOCOL_VERSION);
  assert.equal(init.result.serverInfo.name, "sbs-adsense");
  assert.equal(init.result.serverInfo, SERVER_INFO);

  const list = handleMessage({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, baseConfig);
  assert.equal(list.result.tools.length, 6);
  const names = TOOLS.map((tool) => tool.name);
  assert.deepEqual(names, [
    "list_accounts",
    "run_report",
    "list_ad_units",
    "list_policy_issues",
    "list_alerts",
    "list_sites",
  ]);
  const runReport = TOOLS.find((tool) => tool.name === "run_report");
  assert.match(runReport.description, /DOMAIN_NAME==storiesbehindsongs\.com/);
  assert.match(runReport.description, /multisitio/);
  assert.match(runReport.description, /allow_other_domains/);
  assert.equal(runReport.inputSchema.properties.allow_other_domains.default, false);
  assert.equal(runReport.inputSchema.properties.allow_other_domains.type, "boolean");
  assert.deepEqual(runReport.inputSchema.properties.allow_other_domains.enum, undefined);
});

test("tools/call devuelve error de validación sin tocar la red ni el token", async () => {
  const response = await handleMessage(
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "run_report",
        arguments: { start_date: "mal", end_date: "2026-12-27", metrics: ["CLICKS"] },
      },
    },
    baseConfig,
  );
  assert.equal(response.result.isError, true);
  assert.match(response.result.content[0].text, /YYYY-MM-DD/);

  const foreign = await handleMessage(
    {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "run_report",
        arguments: {
          start_date: "2026-12-21",
          end_date: "2026-12-27",
          dimensions: ["DATE"],
          metrics: ["IMPRESSIONS"],
          filters: ["DOMAIN_NAME==viajabus.com.mx"],
        },
      },
    },
    baseConfig,
  );
  assert.equal(foreign.result.isError, true);
  assert.match(foreign.result.content[0].text, /Aislamiento de dominio/);
});
