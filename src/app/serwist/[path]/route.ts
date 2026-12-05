import { spawnSync } from "node:child_process";
import { createSerwistRoute } from "@serwist/turbopack";

function resolveRevision(): string {
  const railwaySha = process.env.RAILWAY_GIT_COMMIT_SHA?.trim();
  if (railwaySha) return railwaySha;

  const git = spawnSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf-8",
  });
  if (git.status === 0 && git.stdout.trim()) return git.stdout.trim();

  const deploymentId = process.env.RAILWAY_DEPLOYMENT_ID?.trim();
  if (deploymentId) return deploymentId;

  return `local-${new Date().toISOString().slice(0, 10)}`;
}

const revision = resolveRevision();
const killSwitch = process.env.PWA_KILL_SWITCH === "true";

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    additionalPrecacheEntries: [{ url: "/offline/", revision }],
    swSrc: killSwitch ? "src/sw-kill.ts" : "src/sw.ts",
    globPatterns: [
      ".next/static/**/*.{js,css,woff2}",
      "public/icons/*.png",
      "public/brand/*.{svg,webp}",
      "public/flags/*.svg",
    ],
    maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
    useNativeEsbuild: true,
    esbuildOptions: {
      sourcemap: false,
      define: { __SW_REVISION__: JSON.stringify(revision) },
    },
  });
