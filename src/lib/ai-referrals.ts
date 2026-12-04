export type AiReferralSource =
  | "chatgpt"
  | "perplexity"
  | "gemini"
  | "copilot"
  | "claude"
  | "other";

/**
 * Hosts que identifican a un asistente de IA. El orden importa: una marca
 * concreta gana antes de caer en `other`.
 */
const SOURCE_HOSTS: { source: AiReferralSource; hosts: string[] }[] = [
  { source: "chatgpt", hosts: ["chatgpt.com", "chat.openai.com", "openai.com"] },
  { source: "perplexity", hosts: ["perplexity.ai"] },
  { source: "gemini", hosts: ["gemini.google.com", "bard.google.com"] },
  {
    source: "copilot",
    hosts: ["copilot.microsoft.com", "copilot.cloud.microsoft", "edgeservices.bing.com"],
  },
  { source: "claude", hosts: ["claude.ai"] },
];

/** Otros asistentes conocidos que no tienen familia propia en la taxonomía. */
const OTHER_AI_HOSTS = [
  "poe.com",
  "you.com",
  "phind.com",
  "chat.mistral.ai",
  "deepseek.com",
  "chat.deepseek.com",
  "grok.com",
  "x.ai",
  "character.ai",
  "pi.ai",
  "meta.ai",
  "chat.qwen.ai",
];

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

export function referrerHost(referrer: string | null | undefined): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return null;
  }
}

/**
 * Devuelve la familia del asistente que envió la visita, o `null` si el
 * referrer no es un asistente de IA conocido. No inventa `other` para
 * búsquedas normales: un `null` significa que el evento no se emite.
 */
export function classifyAiReferrer(
  referrer: string | null | undefined,
): AiReferralSource | null {
  const host = referrerHost(referrer);
  if (!host) return null;

  for (const { source, hosts } of SOURCE_HOSTS) {
    if (hosts.some((domain) => hostMatches(host, domain))) return source;
  }

  if (OTHER_AI_HOSTS.some((domain) => hostMatches(host, domain))) return "other";

  return null;
}
