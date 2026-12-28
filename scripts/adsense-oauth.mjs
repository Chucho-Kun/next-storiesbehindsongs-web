/**
 * Autorización OAuth 2.0 de un solo uso para la AdSense Management API de
 * storiesbehindsongs.com.
 *
 * Flujo de aplicación instalada (Desktop app) con PKCE S256 + loopback IP:
 * 1. Lee ADSENSE_OAUTH_CLIENT_ID / ADSENSE_OAUTH_CLIENT_SECRET del `.env`.
 * 2. Abre (o imprime) la URL de consentimiento con scope adsense.readonly.
 * 3. Recibe el callback en http://127.0.0.1:<puerto aleatorio>.
 * 4. Guarda el refresh token en ADSENSE_REFRESH_TOKEN_PATH (fuera del repo,
 *    0600; por defecto ~/.config/gcloud/sbs-adsense-oauth.json).
 * 5. Verifica listando las cuentas accesibles (GET /v2/accounts).
 *
 * No usar tokens de otros proyectos (p. ej. viajabus-adsense-oauth.json).
 */

import crypto from "node:crypto";
import http from "node:http";
import { spawn } from "node:child_process";
import {
  OAUTH_AUTH_URL,
  OAUTH_TOKEN_URL,
  SCOPE,
  adsenseGet,
  assertOAuthClientConfig,
  clearTokenCache,
  resolveConfig,
  writeStoredRefreshToken,
} from "./adsense-common.mjs";

function base64url(buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function openBrowser(url) {
  try {
    const command = process.platform === "darwin" ? "open" : "xdg-open";
    const child = spawn(command, [url], { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {
    // Si no se puede abrir el navegador, la URL impresa sirve igual.
  }
}

function htmlPage(title, message) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${title}</title></head>
<body style="font-family:system-ui,sans-serif;padding:2rem;line-height:1.5">
<h1>${title}</h1><p>${message}</p>
</body></html>`;
}

async function waitForCallback(server, timeoutMs = 10 * 60 * 1000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Tiempo agotado esperando el callback de Google (10 min)."));
    }, timeoutMs);
    server.on("request", (req, res) => {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      if (url.pathname !== "/" && url.pathname !== "/callback") {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
      }
      const error = url.searchParams.get("error");
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      if (error) {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(htmlPage("Autorización rechazada", `Google respondió: ${error}`));
        clearTimeout(timer);
        reject(new Error(`Google rechazó la autorización: ${error}`));
        return;
      }
      if (!code || !state) {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(htmlPage("Callback incompleto", "Faltó code o state en la respuesta."));
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        htmlPage(
          "Listo",
          "Autorización recibida. Ya puedes cerrar esta pestaña y volver a la terminal.",
        ),
      );
      clearTimeout(timer);
      resolve({ code, state });
    });
  });
}

async function main() {
  const config = resolveConfig();
  assertOAuthClientConfig(config);

  const codeVerifier = base64url(crypto.randomBytes(48));
  const codeChallenge = base64url(
    crypto.createHash("sha256").update(codeVerifier).digest(),
  );
  const state = base64url(crypto.randomBytes(24));

  const server = http.createServer();
  await new Promise((resolveReady, rejectReady) => {
    server.once("error", rejectReady);
    server.listen(0, "127.0.0.1", resolveReady);
  });
  const address = server.address();
  const redirectUri = `http://127.0.0.1:${address.port}`;

  const authUrl = new URL(OAUTH_AUTH_URL);
  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", SCOPE);
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const callbackPromise = waitForCallback(server);
  console.log("Abre esta URL en el navegador y autoriza la cuenta de AdSense:");
  console.log(authUrl.toString());
  console.log(`\nEscuchando el callback en ${redirectUri} ...`);
  openBrowser(authUrl.toString());

  try {
    const callback = await callbackPromise;
    if (callback.state !== state) {
      throw new Error("El state del callback no coincide; autorización abortada.");
    }
    const body = new URLSearchParams({
      code: callback.code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: codeVerifier,
    });
    const response = await fetch(OAUTH_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.refresh_token) {
      const detail =
        payload.error_description ||
        payload.error ||
        `HTTP ${response.status}${payload.refresh_token ? "" : " (sin refresh_token)"}`;
      throw new Error(
        `No se pudo obtener el refresh token: ${detail}. Revisa que el OAuth client sea de tipo Desktop app y el consent screen permita el scope.`,
      );
    }
    writeStoredRefreshToken(config, payload);
    clearTokenCache();
    console.log(`\nRefresh token guardado en ${config.tokenPath} (permisos 600).`);

    try {
      const accounts = await adsenseGet(config, "accounts", [["pageSize", "100"]]);
      const list = accounts?.accounts || [];
      const names = list.map((account) => `${account.name} (${account.displayName})`);
      if (names.length > 0) {
        console.log(`Cuentas de AdSense accesibles: ${names.join(", ")}`);
      } else {
        console.log("Advertencia: la cuenta de Google no devolvió cuentas de AdSense.");
      }
      console.log(`Sitio autorizado para reportes de este proyecto: ${config.siteDomain}`);
    } catch (error) {
      console.log(
        `Advertencia: token guardado, pero no se pudo consultar accounts: ${error.message}`,
      );
      console.log(
        "Revisa que AdSense Management API esté habilitada en el proyecto GCP y que la cuenta autorizada tenga acceso.",
      );
    }
  } finally {
    server.close();
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
