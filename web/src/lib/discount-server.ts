import "server-only";
import { db, hasDb } from "./db";
import { cleanCode, type Code } from "./discount";

/** Looks up a code (any capitalisation). Null when there is no database or no such code. */
export async function findCode(raw: string): Promise<Code | null> {
  const code = cleanCode(raw);
  if (!hasDb || !code) return null;
  const c = await db().discountCode.findUnique({ where: { code } });
  if (!c) return null;
  return {
    code: c.code,
    percentOff: c.percentOff,
    amountOff: c.amountOff,
    plan: c.plan,
    stackWithSale: c.stackWithSale,
    startsAt: c.startsAt?.getTime() ?? null,
    endsAt: c.endsAt?.getTime() ?? null,
    maxUses: c.maxUses,
    uses: c.uses,
    active: c.active,
  };
}
