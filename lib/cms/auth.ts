import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { cmsDatabase } from "./db";
import { cache } from "react";
import { headers } from "next/headers";

export function ownerEmail() {
  return process.env.CMS_OWNER_EMAIL?.trim().toLowerCase();
}

export function createCmsAuth(bootstrap = false) {
  const database = cmsDatabase();
  const secret = process.env.CMS_AUTH_SECRET;
  const owner = ownerEmail();
  const alias = process.env.CMS_OWNER_SIGN_IN_EMAIL?.trim().toLowerCase();
  const baseURL = process.env.CMS_AUTH_URL;
  if (!database || !baseURL || !secret || secret.length < 32 || !owner) return undefined;
  const url = new URL(baseURL);
  if (!["http:", "https:"].includes(url.protocol) || (url.protocol === "http:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) {
    throw new Error("CMS_AUTH_URL must use HTTPS outside loopback.");
  }
  const socket = bootstrap && new URL(process.env.PORTFOLIO_DATABASE_URL!).searchParams.get("host");
  const isolatedBootstrap = url.protocol === "http:" && typeof socket === "string" && socket.startsWith("/");
  return betterAuth({
    database, secret, baseURL: url.origin, appName: "Kisu Portfolio",
    trustedOrigins: [url.origin],
    advanced: {
      cookiePrefix: "kisu-cms",
      useSecureCookies: url.protocol === "https:",
      ipAddress: { ipAddressHeaders: process.env.VERCEL === "1" ? ["x-vercel-forwarded-for"] : [] },
    },
    emailAndPassword: { enabled: true, disableSignUp: !bootstrap, autoSignIn: false, minPasswordLength: isolatedBootstrap ? 8 : 14 },
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60, cookieCache: { enabled: false } },
    rateLimit: { enabled: true, storage: "database", customRules: { "/sign-in/email": { window: 60, max: 8 } } },
    hooks: {
      before: createAuthMiddleware(async context => {
        if (context.path !== "/sign-in/email" && !(bootstrap && context.path === "/sign-up/email")) return;
        const email = context.body?.email;
        if (context.path === "/sign-in/email" && typeof email === "string" && alias && email.trim().toLowerCase() === alias) {
          return { context: { body: { ...context.body, email: owner } } };
        }
        if (typeof email !== "string" || email.trim().toLowerCase() !== owner) {
          throw new APIError("UNAUTHORIZED", { message: "Email or password is incorrect." });
        }
      }),
    },
  });
}

let auth: ReturnType<typeof createCmsAuth>;
export function cmsAuth() {
  auth ??= createCmsAuth();
  return auth;
}

export async function hasOwnerSession(headers: Headers) {
  const service = cmsAuth();
  if (!service) return false;
  const session = await service.api.getSession({ headers });
  return Boolean(session && session.user.email.toLowerCase() === ownerEmail());
}

export const studioSession = cache(async () => hasOwnerSession(await headers()));
