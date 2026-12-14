import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cleanTotpSecret } from "@/lib/totp";

// The admin is one person: you. Sign in with ADMIN_EMAIL + ADMIN_PASSWORD (12+ characters),
// plus a 6-digit authenticator code once ADMIN_TOTP_SECRET is set (Settings → Two-step sign-in).
// Changing any of the three signs out every open admin session.

const COOKIE = "archelle_admin";
const DAYS = 7;

export type AdminLogin = { email: string; password: string; totp: string | null };

export function adminLogin(): AdminLogin | null {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email.includes("@") || password.length < 12) return null;
  return { email, password, totp: cleanTotpSecret(process.env.ADMIN_TOTP_SECRET) };
}

/** Why the admin is switched off, in plain words, or null when it's ready. */
export function adminSetupProblem() {
  if (!(process.env.ADMIN_EMAIL ?? "").includes("@")) return "Set ADMIN_EMAIL (the email you sign in with)";
  if ((process.env.ADMIN_PASSWORD ?? "").length < 12) return "Set ADMIN_PASSWORD (at least 12 characters)";
  return null;
}

/** True when ADMIN_TOTP_SECRET is filled in but isn't a valid secret (so two-step is off by mistake). */
export const totpSecretBroken = () => Boolean(process.env.ADMIN_TOTP_SECRET?.trim()) && !cleanTotpSecret(process.env.ADMIN_TOTP_SECRET);

const key = (a: AdminLogin) =>
  createHash("sha256").update(`archelle-admin:${a.email}:${a.password}:${a.totp ?? ""}`).digest();
const sign = (a: AdminLogin, exp: string) => createHmac("sha256", key(a)).update(exp).digest("base64url");

export function same(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

/** Checks email and password together, so a wrong answer never says which one was wrong. */
export function credentialsMatch(email: string, password: string) {
  const a = adminLogin();
  if (!a) return false;
  const e = same(email.trim().toLowerCase(), a.email);
  const p = same(password, a.password);
  return e && p;
}

/** A short, one-way tag for the visitor's network address, so lockouts are per visitor. */
export async function visitorTag() {
  const h = await headers();
  // On Vercel, x-real-ip is set by Vercel itself. Behind your own proxy (Caddy), the last
  // x-forwarded-for entry is the one the proxy added, so a visitor can't fake it.
  const ip = process.env.VERCEL
    ? h.get("x-real-ip")
    : h.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return createHash("sha256").update(`archelle-visitor:${ip || "direct"}`).digest("base64url").slice(0, 16);
}

export async function startAdminSession() {
  const a = adminLogin();
  if (!a) return;
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(a, exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: DAYS * 86400,
  });
}

export async function endAdminSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  const a = adminLogin();
  const v = (await cookies()).get(COOKIE)?.value;
  if (!a || !v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return same(sig, sign(a, exp));
}

/** Use at the top of every admin page and every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
