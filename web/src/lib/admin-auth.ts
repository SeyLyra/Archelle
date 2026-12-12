import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// The admin is one person: you. Sign in with ADMIN_PASSWORD (set it on your host, 12+ characters).
// Changing ADMIN_PASSWORD signs out every open admin session.

const COOKIE = "archelle_admin";
const DAYS = 7;

export const adminPassword = () => {
  const p = process.env.ADMIN_PASSWORD ?? "";
  return p.length >= 12 ? p : null;
};

const key = (p: string) => createHash("sha256").update(`archelle-admin:${p}`).digest();
const sign = (p: string, exp: string) => createHmac("sha256", key(p)).update(exp).digest("base64url");

function same(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function passwordMatches(input: string) {
  const p = adminPassword();
  return p !== null && same(input, p);
}

export async function startAdminSession() {
  const p = adminPassword();
  if (!p) return;
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(p, exp)}`, {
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
  const p = adminPassword();
  const v = (await cookies()).get(COOKIE)?.value;
  if (!p || !v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return same(sig, sign(p, exp));
}

/** Use at the top of every admin page and every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
