import { NextResponse } from "next/server";
import { isIP } from "node:net";
import { contactForm } from "@/lib/data";
import { rateLimitSubmission } from "@/lib/rate-limit";
import { readLimitedBody } from "@/lib/request-body";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 10 * 1024;
const NAME_MAX = 80;
const EMAIL_MAX = 120;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

const MIN_ELAPSED_MS = 3000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fail(status: number, message: string, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers });
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isSameOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const candidate = request.headers.get("origin") ?? request.headers.get("referer");
  if (!candidate) return false;
  try {
    const candidateOrigin = new URL(candidate).origin;
    const allowed = new Set([new URL(request.url).origin]);
    const host = request.headers.get("host");
    const protocol = process.env.VERCEL === "1" ? "https:" : new URL(request.url).protocol;
    if (host) allowed.add(new URL(`${protocol}//${host}`).origin);
    if (allowed.has(candidateOrigin)) return true;
    return Boolean(process.env.SITE_URL && candidateOrigin === new URL(process.env.SITE_URL).origin);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, contactForm.errors.invalidRequest);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return fail(415, contactForm.errors.invalidRequest);
  }

  let payload: unknown;
  try {
    const bytes = await readLimitedBody(request, MAX_BODY_BYTES);
    if (!bytes) return fail(413, contactForm.errors.invalidRequest);
    payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return fail(400, contactForm.errors.invalidRequest);
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return fail(400, contactForm.errors.invalidRequest);
  }
  const body = payload as Record<string, unknown>;

  if (str(body.company) !== "") {
    return NextResponse.json({ ok: true });
  }

  const startedAt = Number(body.startedAt);
  if (
    !Number.isFinite(startedAt) ||
    startedAt <= 0 ||
    Date.now() - startedAt < MIN_ELAPSED_MS
  ) {
    return fail(400, contactForm.errors.invalidRequest);
  }

  if (body.consent !== true) {
    return fail(400, contactForm.errors.missingConsent);
  }

  const name = str(body.name);
  const email = str(body.email);
  const service = str(body.service);
  const message = str(body.message);

  if (!name || name.length > NAME_MAX) {
    return fail(400, contactForm.errors.invalidFields);
  }
  if (!email || email.length > EMAIL_MAX || !EMAIL_RE.test(email)) {
    return fail(400, contactForm.errors.invalidEmail);
  }
  if (!contactForm.services.includes(service)) {
    return fail(400, contactForm.errors.invalidFields);
  }
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
    return fail(400, contactForm.errors.invalidFields);
  }

  const forwardedIp = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.trim() ?? ""
    : "";
  const limit = await rateLimitSubmission(isIP(forwardedIp) ? forwardedIp : "unknown");
  if ("unavailable" in limit) {
    return fail(503, contactForm.errors.sendFailed, { "Retry-After": "5" });
  }
  if (!limit.allowed) {
    return fail(429, contactForm.errors.rateLimited, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const formId = process.env.FORMSPREE_FORM_ID;
  if (!formId || !/^[A-Za-z0-9_-]+$/.test(formId)) {
    console.error("[contact] FORMSPREE_FORM_ID is missing or invalid");
    return fail(500, contactForm.errors.sendFailed);
  }

  try {
    const upstream = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ name, email, service, message }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      console.error("[contact] upstream submission failed", upstream.status);
      return fail(502, contactForm.errors.sendFailed);
    }
  } catch {
    console.error("[contact] upstream request failed");
    return fail(502, contactForm.errors.sendFailed);
  }

  return NextResponse.json({ ok: true });
}
