/**
 * Utilidades compartidas del MCP local de AdSense de storiesbehindsongs.com
 * (solo lectura, AdSense Management API v2).
 *
 * La AdSense Management API NO admite service accounts: se usa OAuth 2.0 de
 * aplicación instalada (Desktop app) con scope adsense.readonly. El refresh
 * token vive fuera del repo; el client id/secret y la cuenta se leen del `.env`
 * del proyecto (o del archivo indicado en ADSENSE_ENV_FILE).
 *
 * Regla de aislamiento: la cuenta pub-1429265610923949 es MULTISITIO. Los
 * reportes de este proyecto SOLO pueden consultar storiesbehindsongs.com
 * (SITE_DOMAIN, configurable con ADSENSE_SITE_DOMAIN).
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SCOPE = "https://www.googleapis.com/auth/adsense.readonly";
export const ADSENSE_API_BASE = "https://adsense.googleapis.com/v2";
export const OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const OAUTH_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

/** Dominio único que este repositorio puede consultar. */
export const SITE_DOMAIN = "storiesbehindsongs.com";
export const DEFAULT_REFRESH_TOKEN_PATH = "~/.config/gcloud/sbs-adsense-oauth.json";

const __filename = fileURLToPath(import.meta.url);
export const REPO_ROOT = path.resolve(path.dirname(__filename), "..");

/** Lee un `.env` simple sin dependencias: KEY=valor, comillas y # comentarios. */
export function parseDotEnv(text) {
  const out = {};
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      const inlineComment = value.search(/\s#/);
      if (inlineComment >= 0) value = value.slice(0, inlineComment).trim();
    }
    out[key] = value;
  }
  return out;
}

/** Carga `.env` del repo sin sobrescribir variables ya presentes en el entorno. */
export function loadDotEnv(repoRoot = REPO_ROOT, env = process.env) {
  const file = env.ADSENSE_ENV_FILE || path.join(repoRoot, ".env");
  if (!fs.existsSync(file)) return;
  const parsed = parseDotEnv(fs.readFileSync(file, "utf8"));
  for (const [key, value] of Object.entries(parsed)) {
    if (env[key] === undefined) env[key] = value;
  }
}

export function expandHome(value) {
  if (!value) return value;
  if (value === "~") return os.homedir();
  if (value.startsWith("~/")) return path.join(os.homedir(), value.slice(2));
  return value;
}

export function normalizeAccountId(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("accounts/") ? trimmed.slice("accounts/".length) : trimmed;
}

/** Normaliza un dominio/host: minúsculas, sin protocolo, ruta ni punto final. */
export function normalizeSiteDomain(value) {
  let domain = String(value || "").trim().toLowerCase();
  if (!domain) return "";
  domain = domain.replace(/^https?:\/\//, "");
  domain = domain.split(/[/?#]/)[0];
  domain = domain.replace(/\.+$/, "");
  return domain;
}

export function isValidSiteDomain(value) {
  return /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(
    normalizeSiteDomain(value),
  );
}

export function resolveConfig(env = process.env, repoRoot = REPO_ROOT) {
  loadDotEnv(repoRoot, env);
  const clientId = (env.ADSENSE_OAUTH_CLIENT_ID || "").trim();
  const clientSecret = (env.ADSENSE_OAUTH_CLIENT_SECRET || "").trim();
  const accountId = normalizeAccountId(env.ADSENSE_ACCOUNT_ID);
  const tokenPath = expandHome(
    (env.ADSENSE_REFRESH_TOKEN_PATH || "").trim() || DEFAULT_REFRESH_TOKEN_PATH,
  );
  const siteDomain =
    normalizeSiteDomain(env.ADSENSE_SITE_DOMAIN || SITE_DOMAIN) || SITE_DOMAIN;
  return {
    clientId,
    clientSecret,
    accountId,
    tokenPath,
    siteDomain,
    currencyCode: (env.ADSENSE_CURRENCY_CODE || "MXN").trim(),
    languageCode: (env.ADSENSE_LANGUAGE_CODE || "es").trim(),
    reportingTimeZone: (env.ADSENSE_REPORTING_TIME_ZONE || "ACCOUNT_TIME_ZONE").trim(),
  };
}

export function assertOAuthClientConfig(config) {
  if (!config.clientId || !config.clientSecret) {
    throw new Error(
      "Faltan ADSENSE_OAUTH_CLIENT_ID / ADSENSE_OAUTH_CLIENT_SECRET en el .env del proyecto.",
    );
  }
}

function parseDateParts(value, label) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) {
    throw new Error(`${label} debe tener formato YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`${label} no es una fecha válida: ${value}`);
  }
  return { year, month, day };
}

const DOMAIN_FILTER_RE =
  /^(DOMAIN_NAME|OWNED_SITE_DOMAIN_NAME)\s*(==|=@|=~|!=|!@)\s*(.+)$/i;
const HOST_LIKE_RE = /(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}/gi;

function cleanFilterValue(value) {
  return String(value || "")
    .trim()
    .replace(/^["']|["']$/g, "");
}

function isSiteOrSubdomain(candidate, siteDomain) {
  const host = normalizeSiteDomain(candidate);
  return host === siteDomain || host.endsWith(`.${siteDomain}`);
}

/**
 * Aplica la regla de aislamiento a los filtros de run_report:
 * - rechaza cualquier filtro que apunte a un dominio ajeno al sitio;
 * - inyecta DOMAIN_NAME==<siteDomain> si el llamador no lo incluyó;
 * - solo si allowOtherDomains === true (parámetro explícito, desactivado por
 *   defecto) deja pasar filtros de otros dominios o sin filtro de dominio.
 */
export function applyDomainIsolation(filters, options = {}) {
  const siteDomain = normalizeSiteDomain(options.siteDomain || SITE_DOMAIN);
  if (!isValidSiteDomain(siteDomain)) {
    throw new Error(`ADSENSE_SITE_DOMAIN no es un dominio válido: ${options.siteDomain}`);
  }
  const allowOtherDomains = options.allowOtherDomains === true;
  const input = Array.isArray(filters)
    ? filters.map((f) => String(f).trim()).filter(Boolean)
    : [];

  if (allowOtherDomains) {
    return { filters: input, injected: false, allowOtherDomains: true, siteDomain };
  }

  const output = [];
  let hasDomainFilter = false;
  for (const filter of input) {
    const domainMatch = DOMAIN_FILTER_RE.exec(filter);
    if (domainMatch) {
      const key = domainMatch[1].toUpperCase();
      const target = normalizeSiteDomain(cleanFilterValue(domainMatch[3]));
      if (!isSiteOrSubdomain(target, siteDomain)) {
        throw new Error(
          `Aislamiento de dominio: el filtro "${filter}" apunta a "${target || "(vacío)"}", ` +
            `pero este proyecto solo puede consultar ${siteDomain}. ` +
            "No se permiten datos de otros sitios de la cuenta multisitio.",
        );
      }
      if (key === "DOMAIN_NAME") hasDomainFilter = true;
      output.push(filter);
      continue;
    }

    const hostLike = filter.match(HOST_LIKE_RE) || [];
    for (const host of hostLike) {
      if (!isSiteOrSubdomain(host, siteDomain)) {
        throw new Error(
          `Aislamiento de dominio: el filtro "${filter}" contiene el dominio ajeno "${host}". ` +
            `Este proyecto solo puede consultar ${siteDomain}.`,
        );
      }
    }
    output.push(filter);
  }

  if (!hasDomainFilter) {
    output.push(`DOMAIN_NAME==${siteDomain}`);
  }
  return { filters: output, injected: !hasDomainFilter, allowOtherDomains: false, siteDomain };
}

/**
 * Construye la query de `accounts.reports.generate`.
 * Devuelve pares [clave, valor] porque dimensiones/métricas/filtros se repiten.
 */
export function buildReportQuery(args, config) {
  if (!args || typeof args !== "object") {
    throw new Error("Argumentos inválidos para run_report.");
  }
  const start = parseDateParts(args.start_date, "start_date");
  const end = parseDateParts(args.end_date, "end_date");
  if (
    Date.UTC(end.year, end.month - 1, end.day) <
    Date.UTC(start.year, start.month - 1, start.day)
  ) {
    throw new Error("end_date no puede ser anterior a start_date.");
  }
  const metrics = Array.isArray(args.metrics)
    ? args.metrics.map((m) => String(m).trim()).filter(Boolean)
    : [];
  if (metrics.length === 0) {
    throw new Error("metrics es obligatorio y debe incluir al menos una métrica.");
  }
  const dimensions = Array.isArray(args.dimensions)
    ? args.dimensions.map((d) => String(d).trim()).filter(Boolean)
    : [];
  const orderBy = Array.isArray(args.order_by)
    ? args.order_by.map((o) => String(o).trim()).filter(Boolean)
    : [];
  const accountId = normalizeAccountId(args.account_id || config.accountId);
  if (!accountId) {
    throw new Error("Falta ADSENSE_ACCOUNT_ID en el .env o el argumento account_id.");
  }
  if (args.limit !== undefined && args.limit !== null) {
    const limit = Number(args.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 1_000_000) {
      throw new Error("limit debe ser un entero entre 1 y 1,000,000.");
    }
  }

  const isolation = applyDomainIsolation(args.filters, {
    siteDomain: config.siteDomain || SITE_DOMAIN,
    allowOtherDomains: args.allow_other_domains === true,
  });

  const params = [
    ["dateRange", "CUSTOM"],
    ["startDate.year", String(start.year)],
    ["startDate.month", String(start.month)],
    ["startDate.day", String(start.day)],
    ["endDate.year", String(end.year)],
    ["endDate.month", String(end.month)],
    ["endDate.day", String(end.day)],
    ["reportingTimeZone", args.reporting_time_zone || config.reportingTimeZone],
    ["currencyCode", args.currency_code || config.currencyCode],
    ["languageCode", args.language_code || config.languageCode],
  ];
  for (const dimension of dimensions) params.push(["dimensions", dimension]);
  for (const metric of metrics) params.push(["metrics", metric]);
  for (const filter of isolation.filters) params.push(["filters", filter]);
  for (const item of orderBy) params.push(["orderBy", item]);
  if (args.limit !== undefined && args.limit !== null) {
    params.push(["limit", String(Number(args.limit))]);
  }
  return {
    accountId,
    params,
    start,
    end,
    siteDomain: isolation.siteDomain,
    filters: isolation.filters,
    domainFilterInjected: isolation.injected,
    allowOtherDomains: isolation.allowOtherDomains,
  };
}

function cellValue(cell, header) {
  if (!cell || cell.value === undefined || cell.value === null) return null;
  if (cell.value === "") return null;
  if (header?.type === "DIMENSION") return cell.value;
  const numeric = Number(cell.value);
  return Number.isFinite(numeric) ? numeric : cell.value;
}

function normalizeRow(row, headers) {
  if (!row || !Array.isArray(row.cells)) return null;
  const out = {};
  headers.forEach((header, index) => {
    out[header.name] = cellValue(row.cells[index], header);
  });
  return out;
}

/** Convierte la respuesta cruda de AdSense en filas con nombre de columna. */
export function normalizeReport(raw) {
  const headers = (raw?.headers || []).map((header) => ({
    name: header.name,
    type: header.type,
    ...(header.currencyCode ? { currencyCode: header.currencyCode } : {}),
  }));
  const rows = (raw?.rows || []).map((row) => normalizeRow(row, headers)).filter(Boolean);
  return {
    startDate: raw?.startDate || null,
    endDate: raw?.endDate || null,
    headers,
    rows,
    totals: normalizeRow(raw?.totals, headers),
    averages: normalizeRow(raw?.averages, headers),
    totalMatchedRows: raw?.totalMatchedRows ? Number(raw.totalMatchedRows) : rows.length,
    warnings: raw?.warnings || [],
  };
}

/** True si hay client id/secret y el archivo de token existe con refresh_token. */
export function hasStoredRefreshToken(config) {
  try {
    const parsed = JSON.parse(fs.readFileSync(config.tokenPath, "utf8"));
    return Boolean(parsed?.refresh_token);
  } catch {
    return false;
  }
}

export function readStoredRefreshToken(config) {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(config.tokenPath, "utf8"));
  } catch {
    throw new Error(
      `No se encontró el refresh token en ${config.tokenPath}. Ejecuta "npm run adsense:auth" una vez.`,
    );
  }
  if (!parsed?.refresh_token) {
    throw new Error(
      `El archivo ${config.tokenPath} no contiene refresh_token. Ejecuta "npm run adsense:auth".`,
    );
  }
  return parsed;
}

export function writeStoredRefreshToken(config, payload) {
  const dir = path.dirname(config.tokenPath);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const data = {
    refresh_token: payload.refresh_token,
    token_type: payload.token_type || "Bearer",
    scope: payload.scope || SCOPE,
    obtained_at: new Date().toISOString(),
  };
  fs.writeFileSync(config.tokenPath, `${JSON.stringify(data, null, 2)}\n`, {
    mode: 0o600,
  });
  try {
    fs.chmodSync(config.tokenPath, 0o600);
  } catch {
    // En sistemas sin permisos POSIX no falla el guardado.
  }
}

let tokenCache = { key: "", token: "", expiresAt: 0 };

/** Obtiene (y cachea en memoria) un access token a partir del refresh token. */
export async function getAccessToken(config, { force = false, fetchImpl = fetch } = {}) {
  const cacheKey = `${config.tokenPath}|${config.clientId}`;
  const now = Date.now();
  if (!force && tokenCache.key === cacheKey && tokenCache.token && tokenCache.expiresAt > now) {
    return tokenCache.token;
  }
  assertOAuthClientConfig(config);
  const stored = readStoredRefreshToken(config);
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: stored.refresh_token,
    grant_type: "refresh_token",
  });
  const response = await fetchImpl(OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(20_000),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) {
    const detail = payload.error_description || payload.error || `HTTP ${response.status}`;
    const hint =
      String(payload.error || "").includes("invalid_grant")
        ? ' El refresh token caducó o fue revocado: ejecuta "npm run adsense:auth" de nuevo.'
        : "";
    throw new Error(`No se pudo refrescar el access token de AdSense: ${detail}.${hint}`);
  }
  tokenCache = {
    key: cacheKey,
    token: payload.access_token,
    expiresAt: now + Math.max(30, Number(payload.expires_in || 3600) - 60) * 1000,
  };
  return tokenCache.token;
}

export function clearTokenCache() {
  tokenCache = { key: "", token: "", expiresAt: 0 };
}

/** GET autenticado a la AdSense Management API v2. Solo lectura. */
export async function adsenseGet(config, pathName, params = [], { fetchImpl = fetch } = {}) {
  const url = new URL(`${ADSENSE_API_BASE}/${pathName.replace(/^\/+/, "")}`);
  for (const [key, value] of params) {
    if (value !== undefined && value !== null) url.searchParams.append(key, String(value));
  }
  const requestOnce = async (accessToken) =>
    fetchImpl(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(30_000),
    });

  let accessToken = await getAccessToken(config, { fetchImpl });
  let response = await requestOnce(accessToken);
  if (response.status === 401) {
    accessToken = await getAccessToken(config, { force: true, fetchImpl });
    response = await requestOnce(accessToken);
  }
  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text };
  }
  if (!response.ok) {
    const error = payload?.error || {};
    const detail = error.message || payload.raw || `HTTP ${response.status}`;
    let hint = "";
    if (response.status === 403) {
      hint =
        " Revisa que AdSense Management API esté habilitada en el proyecto GCP y que la cuenta autorizada tenga acceso a esta cuenta de AdSense.";
    } else if (response.status === 429) {
      hint = " Cuota de la API excedida; espera unos minutos.";
    }
    throw new Error(`AdSense API ${response.status} (${error.status || "ERROR"}): ${detail}.${hint}`);
  }
  return payload;
}

export async function paginate(config, pathName, itemsKey, params = [], { fetchImpl = fetch } = {}) {
  const items = [];
  let pageToken;
  for (let page = 0; page < 100; page += 1) {
    const query = [...params];
    if (pageToken) query.push(["pageToken", pageToken]);
    const payload = await adsenseGet(config, pathName, query, { fetchImpl });
    const batch = Array.isArray(payload?.[itemsKey]) ? payload[itemsKey] : [];
    items.push(...batch);
    pageToken = payload?.nextPageToken;
    if (!pageToken) break;
  }
  return items;
}
