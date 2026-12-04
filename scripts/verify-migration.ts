/**
 * Verifica la migración de URLs clásicas contra un servidor.
 *
 * Uso:
 *   npx tsx scripts/verify-migration.ts --base http://localhost:3000
 *   npx tsx scripts/verify-migration.ts --base https://storiesbehindsongs.com
 *
 * Comprueba 301 + Location final, rutas nuevas 200 y 404 real.
 * No sigue redirects: así detecta cadenas y destinos equivocados.
 */

type LegacyCase = { from: string; to: string };

const LEGACY: LegacyCase[] = [
  { from: "/index.php", to: "/" },
  { from: "/en/", to: "/" },
  { from: "/en/read/nirvana/polly/", to: "/read/nirvana/polly/" },
  { from: "/es/", to: "/" },
  { from: "/es/leer/nirvana/polly/", to: "/" },
  { from: "/bandas/", to: "/bands/" },
  { from: "/bandas/nirvana/", to: "/bands/nirvana/" },
  { from: "/banda/nirvana.php", to: "/bands/nirvana/" },
  { from: "/leer/nirvana/polly/", to: "/read/nirvana/polly/" },
  { from: "/videoclip/nirvana/polly/", to: "/videos/nirvana/polly/" },
  { from: "/quienes-somos/", to: "/about/" },
  { from: "/aviso-privacidad/", to: "/notice-of-privacy/" },
  { from: "/contacto/", to: "/contact/" },
  { from: "/sitemaps/stories.xml", to: "/sitemap.xml" },
  { from: "/feed/rss.xml", to: "/feed.xml" },
  { from: "/plataforma/algo/", to: "/" },
];

const OK = [
  "/",
  "/bands/nirvana/",
  "/read/nirvana/polly/",
  "/videos/nirvana/polly/",
  "/sitemap.xml",
  "/robots.txt",
  "/ads.txt",
];

const NOT_FOUND = ["/esta-ruta-no-existe/"];

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? undefined : process.argv[index + 1];
}

async function main() {
  const base = (arg("base") ?? "http://localhost:3000").replace(/\/$/, "");
  let failures = 0;

  const check = async (
    label: string,
    path: string,
    run: () => Promise<boolean>,
  ) => {
    try {
      const ok = await run();
      console.log(`${ok ? "PASS" : "FAIL"} ${label} ${path}`);
      if (!ok) failures += 1;
    } catch (error) {
      console.log(`FAIL ${label} ${path} (${String(error)})`);
      failures += 1;
    }
  };

  for (const { from, to } of LEGACY) {
    await check("301", from, async () => {
      const response = await fetch(`${base}${from}`, { redirect: "manual" });
      if (response.status !== 301) return false;
      const location = response.headers.get("location");
      if (!location) return false;
      return new URL(location, base).pathname === to;
    });
  }

  await check("301 query", "/bandas/nirvana/?utm=x", async () => {
    const response = await fetch(`${base}/bandas/nirvana/?utm=x`, {
      redirect: "manual",
    });
    const location = response.headers.get("location");
    if (!location) return false;
    const url = new URL(location, base);
    return response.status === 301 && url.pathname === "/bands/nirvana/" && url.search === "?utm=x";
  });

  for (const path of OK) {
    await check("200", path, async () => {
      const response = await fetch(`${base}${path}`);
      return response.status === 200;
    });
  }

  for (const path of NOT_FOUND) {
    await check("404", path, async () => {
      const response = await fetch(`${base}${path}`);
      return response.status === 404;
    });
  }

  if (failures > 0) {
    console.error(`\n${failures} comprobaciones fallaron contra ${base}`);
    process.exit(1);
  }

  console.log(`\nTodo en verde contra ${base}`);
}

void main();
