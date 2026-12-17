import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { SHOP_KEYS, TIER_LABEL, type Links, type ShopKey, type Tier } from "./affiliate";
import { db, hasDb } from "./db";
import { codeProblem, describeCode } from "./discount";
import { PLAN_KEYS, type PlanKey } from "./plans";
import { SEASON_KEYS } from "./report-library";
import { defaultConfig, type SiteConfig } from "./site-config";

const TAG = "site-config";

type Loaded = SiteConfig & { contactEmailFromDb?: boolean; linksFromDb?: boolean };

async function load(): Promise<Loaded> {
  const base: Loaded = defaultConfig();
  if (!hasDb) return base;
  try {
    const [plans, settings, links, returning] = await Promise.all([
      db().plan.findMany(),
      db().settings.findUnique({ where: { id: 1 } }),
      db().affiliateLink.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } }),
      db().discountCode.findMany({ where: { active: true, forReturning: true }, orderBy: { createdAt: "desc" } }),
    ]);
    for (const p of plans) {
      if (!PLAN_KEYS.includes(p.key as PlanKey)) continue;
      base.plans[p.key as PlanKey] = { name: p.name, short: p.short, price: p.price, salePrice: p.salePrice, pitch: p.pitch, includes: p.includes };
    }
    // Once the owner has saved settings, the database decides the sale and the links.
    if (settings) {
      base.saleLabel = settings.saleLabel;
      base.saleStartsAt = settings.saleStartsAt?.getTime() ?? null;
      base.saleEndsAt = settings.saleEndsAt?.getTime() ?? null;
      if (settings.contactEmail) {
        base.contactEmail = settings.contactEmail;
        base.contactEmailFromDb = true;
      }
    }
    if (settings || links.length) {
      const out: Links = {};
      for (const l of links) {
        if (!SHOP_KEYS.includes(l.shopKey as ShopKey) || !(l.tier in TIER_LABEL)) continue;
        if (l.season !== "all" && !(SEASON_KEYS as readonly string[]).includes(l.season)) continue;
        const row = (out[l.shopKey as ShopKey] ??= {});
        (row[l.season as keyof typeof row] ??= []).push({ tier: l.tier as Tier, label: l.label, url: `/go/${l.id}`, market: l.market === "local" ? "local" : "global" });
      }
      base.links = out;
      base.linksFromDb = true;
    }
    // The newest returning-customer code that works right now.
    const names = { essential: base.plans.essential.short, signature: base.plans.signature.short };
    const ok = returning.find((c) => !codeProblem({ ...c, startsAt: c.startsAt?.getTime() ?? null, endsAt: c.endsAt?.getTime() ?? null }));
    if (ok) base.comeback = { code: ok.code, text: describeCode(ok, names) };
    return base;
  } catch (e) {
    console.error("Could not load settings from the database; using the built-in ones.", e);
    return base;
  }
}

const cached = unstable_cache(load, [TAG], { tags: [TAG], revalidate: 60 });

/**
 * The live settings, cached for a minute and refreshed straight away when /admin saves.
 * Values from the server settings (.env) are read fresh on every call, so a cache made while the site
 * was being built (without them) never hides them.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  const c = await cached();
  const env = defaultConfig();
  return {
    ...c,
    contactEmail: c.contactEmailFromDb ? c.contactEmail : env.contactEmail,
    links: c.linksFromDb ? c.links : env.links,
  };
}

export function refreshSiteConfig() {
  revalidateTag(TAG);
}
