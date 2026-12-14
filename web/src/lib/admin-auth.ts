import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, hasDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password-hash.mjs";
import { cleanTotpSecret } from "@/lib/totp";

// Who can sign in to /admin:
// - the admin accounts made with `npm run seed` (saved in the database, password scrambled), or
// - while no such account exists yet: ADMIN_EMAIL + ADMIN_PASSWORD from the hosting settings.
// Plus a 6-digit authenticator code once ADMIN_TOTP_SECRET is set (Settings → Two-step sign-in).
// Changing a password, the email or ADMIN_TOTP_SECRET signs out the open admin sessions.

const COOKIE = "archelle_admin";
const DAYS = 7;

type Admin = { id: string; email: string; proof: string };

export const totpSecret = () => cleanTotpSecret(process.env.ADMIN_TOTP_SECRET);

/** True when ADMIN_TOTP_SECRET is filled in but isn't a valid secret (so two-step is off by mistake). */
export const totpSecretBroken = () => Boolean(process.env.ADMIN_TOTP_SECRET?.trim()) && !totpSecret();

function envAdmin(): Admin | null {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email.includes("@") || password.length < 12) return null;
  return { id: "env", email, proof: password };
}

async function dbAccounts() {
  if (!hasDb) return null;
  return db()
    .adminUser.findMany({ select: { id: true, email: true, passwordHash: true } })
    .catch(() => null); // table not made yet, or database down
}

/** Where sign-in comes from: "accounts" (npm run seed), "settings" (ADMIN_EMAIL/ADMIN_PASSWORD) or null (switched off). */
export async function adminSource(): Promise<"accounts" | "settings" | null> {
  if ((await dbAccounts())?.length) return "accounts";
  return envAdmin() ? "settings" : null;
}

function same(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

// Used when the email isn't found, so a wrong email takes as long as a wrong password.
const DUMMY = "scrypt:16384:8:1:AAAAAAAAAAAAAAAAAAAAAA==:" + "A".repeat(86) + "==";

/** Checks email and password together, so a wrong answer never says which one was wrong. */
export async function checkCredentials(emailInput: string, password: string): Promise<Admin | null> {
  const email = emailInput.trim().toLowerCase();
  const accounts = await dbAccounts();
  if (accounts?.length) {
    const row = accounts.find((a) => same(a.email, email));
    const ok = await verifyPassword(password, row?.passwordHash ?? DUMMY).catch(() => false);
    return row && ok ? { id: String(row.id), email: row.email, proof: row.passwordHash } : null;
  }
  const env = envAdmin();
  if (!env) return null;
  const e = same(email, env.email);
  const p = same(password, env.proof);
  return e && p ? env : null;
}

async function adminById(id: string): Promise<Admin | null> {
  const accounts = await dbAccounts();
  if (accounts?.length) {
    const row = accounts.find((a) => String(a.id) === id);
    return row ? { id, email: row.email, proof: row.passwordHash } : null;
  }
  return id === "env" ? envAdmin() : null;
}

const sign = (a: Admin, body: string) =>
  createHmac("sha256", createHash("sha256").update(`archelle-admin:${a.id}:${a.email}:${a.proof}:${totpSecret() ?? ""}`).digest())
    .update(body)
    .digest("base64url");

/** A short, one-way tag for the visitor's network address, so lockouts are per visitor. */
export async function visitorTag() {
  const h = await headers();
  // On Vercel, x-real-ip is set by Vercel itself. Behind your own proxy (Caddy), the last
  // x-forwarded-for entry is the one the proxy added, so a visitor can't fake it.
  const ip = process.env.VERCEL ? h.get("x-real-ip") : h.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return createHash("sha256").update(`archelle-visitor:${ip || "direct"}`).digest("base64url").slice(0, 16);
}

export async function startAdminSession(a: Admin) {
  const body = `${a.id}.${Date.now() + DAYS * 864e5}`;
  (await cookies()).set(COOKIE, `${body}.${sign(a, body)}`, {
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

/** The signed-in admin, or null. */
export async function currentAdmin(): Promise<Admin | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [id, exp, sig] = v.split(".");
  if (!id || !exp || !sig || !(Number(exp) > Date.now())) return null;
  const a = await adminById(id);
  return a && same(sig, sign(a, `${id}.${exp}`)) ? a : null;
}

export const isAdmin = async () => (await currentAdmin()) !== null;

/** Use at the top of every admin page and every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
