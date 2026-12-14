// Scrambles passwords with scrypt and a random salt, so the database never holds the real password.
// Plain JavaScript, so both the site and `npm run seed` use the same code.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 16384;
const R = 8;
const P = 1;
const LEN = 64;

const run = (password, salt, n, r, p, len) =>
  new Promise((ok, fail) =>
    scrypt(password.normalize("NFKC"), salt, len, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? fail(e) : ok(k))),
  );

/** @param {string} password @returns {Promise<string>} */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await run(password, salt, N, R, P, LEN);
  return `scrypt:${N}:${R}:${P}:${salt.toString("base64")}:${key.toString("base64")}`;
}

/** @param {string} password @param {string} stored @returns {Promise<boolean>} */
export async function verifyPassword(password, stored) {
  const [kind, n, r, p, salt, hash] = String(stored).split(":");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64");
  const got = await run(password, Buffer.from(salt, "base64"), Number(n), Number(r), Number(p), want.length);
  return got.length === want.length && timingSafeEqual(got, want);
}
