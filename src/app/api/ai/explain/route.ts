import { NextRequest } from "next/server";
import { streamTutorExplanation, TutorError } from "@/lib/ai/groq";
import { TUTOR_LIMITS, tutorRateLimits, trustedProxyHops } from "@/lib/ai/config";
import { clientIp, hitAll } from "@/lib/ai/rate-limit";

export const runtime = "nodejs";

// This endpoint spends a shared, paid API key and is open to anyone on the internet, so it is deliberately strict:
// same-site browsers only, JSON only, small bodies, short fields, per-visitor and site-wide rate limits, a hard cap
// on the answer length, and error messages that never contain provider or server internals.

const TEXT_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function reply(message: string, status: number, extra: Record<string, string> = {}) {
  return new Response(message, { status, headers: { ...TEXT_HEADERS, ...extra } });
}

/** Control characters (except line breaks and tabs) have no place in a prompt. */
function clean(value: string): string {
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
}

/** Refuses requests that a browser marks as coming from another website. (curl and scripts are handled by the rate limits.) */
function isCrossSite(req: NextRequest): boolean {
  if (req.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = req.headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return true; // "null" and other opaque origins
  }
  const host = req.headers.get("x-forwarded-host")?.split(",")[0].trim() || req.headers.get("host") || "";
  return originHost !== host;
}

export async function POST(req: NextRequest) {
  if (isCrossSite(req)) return reply("Cross-site requests are not allowed.", 403);

  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return reply("Send JSON.", 415);
  }

  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > TUTOR_LIMITS.bodyBytes) return reply("Request too large.", 413);

  // Read at most bodyBytes even if the client lies about (or omits) Content-Length.
  const raw = await req.text().catch(() => null);
  if (raw === null || new TextEncoder().encode(raw).length > TUTOR_LIMITS.bodyBytes) {
    return reply("Request too large.", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply("Invalid request body.", 400);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return reply("Invalid request body.", 400);
  const input = body as Record<string, unknown>;

  const { algorithm, stage, details, question } = input;
  if (typeof algorithm !== "string" || typeof stage !== "string" || typeof details !== "string") {
    return reply("Invalid request body.", 400);
  }
  if (question !== undefined && question !== null && typeof question !== "string") {
    return reply("Invalid request body.", 400);
  }

  const ctx = {
    algorithm: clean(algorithm),
    stage: clean(stage),
    details: clean(details),
    question: typeof question === "string" && clean(question) ? clean(question) : undefined,
  };
  if (!ctx.algorithm || !ctx.stage) return reply("Invalid request body.", 400);
  if (
    ctx.algorithm.length > TUTOR_LIMITS.algorithm ||
    ctx.stage.length > TUTOR_LIMITS.stage ||
    ctx.details.length > TUTOR_LIMITS.details ||
    (ctx.question?.length ?? 0) > TUTOR_LIMITS.question
  ) {
    return reply("Request too large.", 413);
  }

  // Budgets: per visitor (minute + hour) and for the whole site (day). Nothing is counted unless all three allow it.
  const limits = tutorRateLimits();
  const ip = clientIp(req.headers.get("x-forwarded-for"), trustedProxyHops());
  const verdict = hitAll([
    { key: `ai:min:${ip}`, limit: limits.perIpPerMinute, windowMs: 60_000 },
    { key: `ai:hour:${ip}`, limit: limits.perIpPerHour, windowMs: 3_600_000 },
    { key: "ai:global:day", limit: limits.globalPerDay, windowMs: 86_400_000 },
  ]);
  if (!verdict.allowed) {
    return reply("The AI Tutor is getting a lot of questions. Please try again in a little while.", 429, {
      "Retry-After": String(verdict.retryAfterSeconds),
    });
  }

  try {
    const stream = await streamTutorExplanation(ctx, req.signal);
    return new Response(stream, { headers: TEXT_HEADERS });
  } catch (err) {
    if (err instanceof TutorError) {
      return reply(
        err.message,
        err.status,
        err.retryAfterSeconds ? { "Retry-After": String(err.retryAfterSeconds) } : {}
      );
    }
    console.error("[ai-tutor] unexpected error:", err instanceof Error ? err.name : "error");
    return reply("The AI Tutor ran into a problem. Please try again in a moment.", 500);
  }
}
