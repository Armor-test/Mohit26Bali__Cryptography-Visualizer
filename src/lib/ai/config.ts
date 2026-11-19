// Settings for the AI Tutor. Everything that an operator may want to change is read from the environment at call
// time (not at import), so it can be tuned without a rebuild and tests can override it.

/** Maximum sizes of what the browser may send. The tutor only needs a few sentences of context. */
export const TUTOR_LIMITS = {
  bodyBytes: 12_000,
  algorithm: 60,
  stage: 160,
  details: 3_000,
  question: 500,
} as const;

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const DEFAULT_GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export function tutorModel(): string {
  return process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
}

/** gpt-oss models "think" before answering; low keeps the tutor fast and cheap. */
export function isReasoningModel(model: string): boolean {
  return model.startsWith("openai/gpt-oss");
}

export function reasoningEffort(): "low" | "medium" | "high" {
  const value = process.env.GROQ_REASONING_EFFORT?.trim().toLowerCase();
  return value === "medium" || value === "high" ? value : "low";
}

/**
 * Where requests go. Only Groq by default; GROQ_API_URL exists so tests can point at a local fake. To make sure the
 * API key can never be sent to an arbitrary server because of a typo, anything except https:// or a loopback
 * http:// address is ignored.
 */
export function groqUrl(): string {
  const override = process.env.GROQ_API_URL?.trim();
  if (!override) return DEFAULT_GROQ_URL;
  try {
    const url = new URL(override);
    const loopback = url.hostname === "127.0.0.1" || url.hostname === "localhost" || url.hostname === "[::1]";
    if (url.protocol === "https:" || (url.protocol === "http:" && loopback)) return url.toString();
  } catch {
    // fall through to the default
  }
  return DEFAULT_GROQ_URL;
}

function intFromEnv(name: string, fallback: number, min: number, max: number): number {
  const raw = Number(process.env[name]);
  return Number.isInteger(raw) && raw >= min && raw <= max ? raw : fallback;
}

/**
 * Request budgets. The Groq key is shared by every visitor, so each visitor gets a small allowance and the whole
 * site has a daily ceiling (the free Groq tier allows roughly 1,000 requests/day and 8,000 tokens/minute).
 */
export function tutorRateLimits() {
  return {
    perIpPerMinute: intFromEnv("AI_TUTOR_PER_MINUTE", 8, 1, 600),
    perIpPerHour: intFromEnv("AI_TUTOR_PER_HOUR", 60, 1, 10_000),
    globalPerDay: intFromEnv("AI_TUTOR_DAILY_LIMIT", 400, 1, 1_000_000),
  };
}

/** Number of reverse proxies in front of the app (Vercel/Render/nginx = 1). 0 = trust no forwarding header. */
export function trustedProxyHops(): number {
  return intFromEnv("TRUSTED_PROXY_HOPS", 0, 0, 5);
}
