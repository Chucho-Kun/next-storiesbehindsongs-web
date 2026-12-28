#!/usr/bin/env node
/**
 * MCP local de solo lectura para la AdSense Management API v2 de
 * storiesbehindsongs.com.
 *
 * Habla JSON-RPC 2.0 por stdio (protocolo MCP 2024-11-05), sin dependencias
 * externas. Declarado en opencode.jsonc como `sbs-adsense`.
 *
 * Herramientas: list_accounts, run_report, list_ad_units, list_policy_issues,
 * list_alerts, list_sites. Todas las llamadas a AdSense son GET.
 *
 * Aislamiento de datos: la cuenta es MULTISITIO. run_report inyecta siempre
 * DOMAIN_NAME==storiesbehindsongs.com (ADSENSE_SITE_DOMAIN) y rechaza filtros
 * que apunten a otro sitio, salvo allow_other_domains=true explícito.
 */

import readline from "node:readline";
import { pathToFileURL } from "node:url";
import {
  SITE_DOMAIN,
  adsenseGet,
  buildReportQuery,
  normalizeAccountId,
  normalizeReport,
  paginate,
  resolveConfig,
} from "./adsense-common.mjs";

export const SERVER_INFO = { name: "sbs-adsense", version: "0.1.0" };
export const PROTOCOL_VERSION = "2024-11-05";

export const SITE_SLOTS = {
  "in-article": "9211855669",
  sidebar: "1528336569",
  home: "8318758587",
  "in-feed": "6343236479",
  multiplex: "7533649128",
};

const COMMON_METRICS = [
  "PAGE_VIEWS",
  "AD_REQUESTS",
  "MATCHED_AD_REQUESTS",
  "IMPRESSIONS",
  "TOTAL_IMPRESSIONS",
  "INDIVIDUAL_AD_IMPRESSIONS",
  "CLICKS",
  "ESTIMATED_EARNINGS",
  "TOTAL_EARNINGS",
  "AD_REQUESTS_COVERAGE",
  "IMPRESSIONS_CTR",
  "AD_REQUESTS_CTR",
  "PAGE_VIEWS_RPM",
  "IMPRESSIONS_RPM",
];

const COMMON_DIMENSIONS = [
  "DATE",
  "AD_UNIT_NAME",
  "AD_UNIT_ID",
  "PAGE_URL",
  "COUNTRY_CODE",
  "COUNTRY_NAME",
  "PLATFORM_TYPE_CODE",
  "DOMAIN_NAME",
  "PRODUCT_CODE",
  "AD_CLIENT_ID",
];

const SLOT_DESCRIPTION =
  "Slots del sitio (mapeo de referencia): in-article 9211855669, sidebar 1528336569, " +
  "home 8318758587, in-feed 6343236479, multiplex 7533649128.";

export const TOOLS = [
  {
    name: "list_accounts",
    description:
      "Lista las cuentas de AdSense accesibles al token OAuth y muestra la cuenta configurada " +
      "(ADSENSE_ACCOUNT_ID=pub-1429265610923949). Solo lectura.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "run_report",
    description:
      `Genera un reporte ad hoc de AdSense (accounts.reports.generate) para ${SITE_DOMAIN}. ` +
      "AISLAMIENTO OBLIGATORIO: inyecta el filtro DOMAIN_NAME==storiesbehindsongs.com " +
      "(o ADSENSE_SITE_DOMAIN) si el llamador no lo incluye, y rechaza con error cualquier " +
      "filtro que apunte a otro dominio de la cuenta multisitio (p. ej. viajabus.com.mx). " +
      "Solo con allow_other_domains=true (desactivado por defecto, uso diagnóstico explícito) " +
      "se permite consultar otros dominios o totales de cuenta; nunca usarlo para reportes del proyecto. " +
      `${SLOT_DESCRIPTION} Ejemplos de filtros: DOMAIN_NAME==${SITE_DOMAIN}; ` +
      `AD_UNIT_NAME==<nombre de la unidad del slot>; combinar DOMAIN_NAME con AD_UNIT_NAME. ` +
      "Devuelve filas con nombre de columna, totales, promedios y warnings.",
    inputSchema: {
      type: "object",
      properties: {
        start_date: { type: "string", description: "Fecha inicial inclusive YYYY-MM-DD." },
        end_date: { type: "string", description: "Fecha final inclusive YYYY-MM-DD." },
        dimensions: {
          type: "array",
          items: { type: "string" },
          description: `Dimensiones AdSense. Ej.: ${COMMON_DIMENSIONS.join(", ")}.`,
        },
        metrics: {
          type: "array",
          items: { type: "string" },
          description: `Métricas AdSense (al menos una). Ej.: ${COMMON_METRICS.join(", ")}.`,
        },
        filters: {
          type: "array",
          items: { type: "string" },
          description:
            "Filtros AdSense. El dominio se limita automáticamente a storiesbehindsongs.com. " +
            "Ej.: DOMAIN_NAME==storiesbehindsongs.com, AD_UNIT_NAME==<unidad> " +
            "(slots: in-article 9211855669, sidebar 1528336569, home 8318758587, " +
            "in-feed 6343236479, multiplex 7533649128). " +
            "Cualquier filtro o dominio ajeno se rechaza salvo allow_other_domains=true.",
        },
        order_by: {
          type: "array",
          items: { type: "string" },
          description: "Orden, p. ej. -ESTIMATED_EARNINGS o DATE.",
        },
        limit: { type: "integer", minimum: 1, maximum: 1000000 },
        currency_code: { type: "string", description: "ISO-4217; por defecto MXN." },
        language_code: { type: "string", description: "BCP-47; por defecto es." },
        reporting_time_zone: {
          type: "string",
          enum: ["ACCOUNT_TIME_ZONE", "GOOGLE_TIME_ZONE"],
        },
        allow_other_domains: {
          type: "boolean",
          default: false,
          description:
            "Desactivado por defecto. Solo true explícito permite quitar el filtro de dominio " +
            "o consultar otro sitio de la cuenta. No usar para reportes de storiesbehindsongs.com.",
        },
        account_id: { type: "string", description: "Opcional; por defecto ADSENSE_ACCOUNT_ID." },
      },
      required: ["start_date", "end_date", "metrics"],
      additionalProperties: false,
    },
  },
  {
    name: "list_ad_units",
    description:
      "Lista los clientes de anuncios y las unidades (AD_UNIT_NAME / ID) de la cuenta para " +
      "mapear unidades a los slots del sitio (in-article 9211855669, sidebar 1528336569, " +
      "home 8318758587, in-feed 6343236479, multiplex 7533649128). Metadato de cuenta; " +
      "para métricas usar siempre run_report con el filtro de dominio. Solo lectura.",
    inputSchema: {
      type: "object",
      properties: {
        ad_client_id: {
          type: "string",
          description: "Opcional; si se omite recorre todos los ad clients de la cuenta.",
        },
        account_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_policy_issues",
    description:
      "Lista las incidencias del Centro de Políticas de AdSense para la cuenta (metadato de cuenta). Solo lectura.",
    inputSchema: {
      type: "object",
      properties: { account_id: { type: "string" } },
      additionalProperties: false,
    },
  },
  {
    name: "list_alerts",
    description: "Lista las alertas de la cuenta de AdSense (metadato de cuenta). Solo lectura.",
    inputSchema: {
      type: "object",
      properties: {
        language_code: { type: "string", description: "Por defecto es." },
        account_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_sites",
    description:
      "Lista los sitios verificados de la cuenta de AdSense con su estado (metadato de cuenta; " +
      "puede incluir otros dominios de la cuenta multisitio). Para métricas de rendimiento usar " +
      `solo run_report con DOMAIN_NAME==${SITE_DOMAIN}. Solo lectura.`,
    inputSchema: {
      type: "object",
      properties: { account_id: { type: "string" } },
      additionalProperties: false,
    },
  },
];

function accountFromArgs(args, config) {
  const accountId = normalizeAccountId(args?.account_id || config.accountId);
  if (!accountId) {
    throw new Error("Falta ADSENSE_ACCOUNT_ID en el .env o el argumento account_id.");
  }
  return accountId;
}

export async function executeTool(name, args = {}, config = resolveConfig()) {
  if (name === "list_accounts") {
    const payload = await adsenseGet(config, "accounts", [["pageSize", "100"]]);
    const accounts = payload?.accounts || [];
    return {
      configured_account_id: config.accountId || null,
      count: accounts.length,
      accounts: accounts.map((account) => ({
        name: account.name,
        displayName: account.displayName,
        timeZone: account.timeZone?.id || null,
        state: account.state,
        premium: account.premium,
        pendingTasks: account.pendingTasks || [],
      })),
    };
  }
  if (name === "run_report") {
    const { accountId, params, siteDomain, domainFilterInjected, allowOtherDomains } =
      buildReportQuery(args, config);
    const raw = await adsenseGet(config, `accounts/${accountId}/reports:generate`, params);
    return {
      account_id: accountId,
      site_domain: siteDomain,
      domain_isolated: !allowOtherDomains,
      domain_filter_injected: domainFilterInjected,
      ...normalizeReport(raw),
    };
  }
  if (name === "list_ad_units") {
    const accountId = accountFromArgs(args, config);
    const clients = args.ad_client_id
      ? [{ name: `accounts/${accountId}/adclients/${args.ad_client_id}`, reportingDimensionId: args.ad_client_id }]
      : await paginate(config, `accounts/${accountId}/adclients`, "adClients", [["pageSize", "1000"]]);
    const adUnits = [];
    for (const client of clients) {
      const clientId = client.reportingDimensionId || String(client.name || "").split("/").pop();
      const pathName = `accounts/${accountId}/adclients/${encodeURIComponent(clientId)}/adunits`;
      const units = await paginate(config, pathName, "adUnits", [["pageSize", "1000"]]);
      for (const unit of units) {
        adUnits.push({ adClientId: clientId, ...unit });
      }
    }
    return {
      account_id: accountId,
      ad_clients: clients.map((client) => ({
        name: client.name,
        reportingDimensionId: client.reportingDimensionId,
        productCode: client.productCode,
      })),
      ad_units: adUnits,
      count: adUnits.length,
    };
  }
  if (name === "list_policy_issues") {
    const accountId = accountFromArgs(args, config);
    const items = await paginate(
      config,
      `accounts/${accountId}/policyIssues`,
      "policyIssues",
      [["pageSize", "1000"]],
    );
    return { account_id: accountId, count: items.length, policy_issues: items };
  }
  if (name === "list_alerts") {
    const accountId = accountFromArgs(args, config);
    const payload = await adsenseGet(config, `accounts/${accountId}/alerts`, [
      ["languageCode", args.language_code || config.languageCode],
    ]);
    const alerts = payload?.alerts || [];
    return { account_id: accountId, count: alerts.length, alerts };
  }
  if (name === "list_sites") {
    const accountId = accountFromArgs(args, config);
    const sites = await paginate(config, `accounts/${accountId}/sites`, "sites", [
      ["pageSize", "10000"],
    ]);
    return { account_id: accountId, count: sites.length, sites };
  }
  throw new Error(`Herramienta desconocida: ${name}`);
}

function jsonText(value) {
  return JSON.stringify(value, null, 2);
}

export function handleMessage(message, config) {
  if (!message || typeof message !== "object") return null;
  const { id, method, params } = message;
  if (method === "notifications/initialized" || method === "notifications/cancelled") return null;
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  }
  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};
    const resolvedConfig = config || resolveConfig();
    return executeTool(toolName, args, resolvedConfig)
      .then((result) => ({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: jsonText(result) }] },
      }))
      .catch((error) => ({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: error?.message || String(error) }],
          isError: true,
        },
      }));
  }
  if (id !== undefined) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Método no encontrado: ${method}` },
    };
  }
  return null;
}

function writeResponse(response) {
  if (!response) return;
  process.stdout.write(`${JSON.stringify(response)}\n`);
}

export function startStdioServer(config = resolveConfig()) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  let chain = Promise.resolve();
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    chain = chain.then(async () => {
      let message;
      try {
        message = JSON.parse(trimmed);
      } catch (error) {
        writeResponse({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: `JSON inválido: ${error.message}` },
        });
        return;
      }
      const messages = Array.isArray(message) ? message : [message];
      for (const item of messages) {
        const response = await handleMessage(item, config);
        writeResponse(response);
      }
    });
  });
  return chain;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  startStdioServer();
}
