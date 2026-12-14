import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// 6-digit codes from an authenticator app (Google Authenticator, 1Password, Authy...): RFC 6238, 30-second steps.

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP = 30;

export function newTotpSecret() {
  const bytes = randomBytes(20);
  let bits = "";
  for (const b of bytes) bits += b.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) out += ALPHABET[parseInt(bits.slice(i, i + 5), 2)];
  return out;
}

/** Cleans a pasted secret (spaces, lower case) and checks it is valid base32 with at least 80 bits. */
export function cleanTotpSecret(s: string | undefined) {
  const v = (s ?? "").replace(/[\s=-]/g, "").toUpperCase();
  return v.length >= 16 && [...v].every((c) => ALPHABET.includes(c)) ? v : null;
}

function decode(secret: string) {
  let bits = "";
  for (const c of secret) bits += ALPHABET.indexOf(c).toString(2).padStart(5, "0");
  const out: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(out);
}

function codeAt(key: Buffer, step: number) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[h.length - 1] & 0xf;
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/**
 * Returns the time step the code belongs to (so it can't be used twice), or null when it's wrong.
 * Allows one step either side, for a phone clock that is a little off.
 */
export function checkTotp(secret: string, input: string, now = Date.now()): number | null {
  const code = input.replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return null;
  const key = decode(secret);
  const step = Math.floor(now / 1000 / STEP);
  let hit: number | null = null;
  for (const s of [step - 1, step, step + 1]) {
    if (timingSafeEqual(Buffer.from(codeAt(key, s)), Buffer.from(code))) hit = s;
  }
  return hit;
}

export const otpauthUrl = (secret: string, account: string) =>
  `otpauth://totp/${encodeURIComponent(`Archelle:${account}`)}?secret=${secret}&issuer=Archelle&algorithm=SHA1&digits=6&period=${STEP}`;

/** For tests: the code an app would show right now. */
export const totpNow = (secret: string, now = Date.now()) => codeAt(decode(secret), Math.floor(now / 1000 / STEP));
