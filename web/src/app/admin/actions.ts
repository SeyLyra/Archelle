"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { SHOP_KEYS, TIER_LABEL } from "@/lib/affiliate";
import { endAdminSession, passwordMatches, requireAdmin, startAdminSession } from "@/lib/admin-auth";
import { db, hasDb } from "@/lib/db";
import { PLAN_KEYS, type PlanKey } from "@/lib/plans";
import { SEASON_KEYS } from "@/lib/report-library";
import { getSiteConfig, refreshSiteConfig } from "@/lib/site-config-server";
import { cleanCode } from "@/lib/discount";

const text = (max: number) => z.string().trim().min(1).max(max);
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

// After 10 wrong passwords in 15 minutes, sign-in pauses for everyone until the window passes.
const FAIL_LIMIT = 10;
const FAIL_WINDOW_MS = 15 * 60_000;

async function recentFailures() {
  if (!hasDb) return 0;
  return db()
    .usageEvent.count({ where: { kind: "admin_fail", createdAt: { gte: new Date(Date.now() - FAIL_WINDOW_MS) } } })
    .catch(() => 0);
}

export async function login(form: FormData) {
  if ((await recentFailures()) >= FAIL_LIMIT) redirect("/admin/login?error=locked");
  if (!passwordMatches(str(form, "password"))) {
    if (hasDb) await db().usageEvent.create({ data: { kind: "admin_fail" } }).catch(() => {});
    await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
    redirect("/admin/login?error=1");
  }
  await startAdminSession();
  redirect("/admin");
}

export async function logout() {
  await endAdminSession();
  redirect("/admin/login");
}

async function guard() {
  await requireAdmin();
  if (!hasDb) redirect("/admin?error=no-db");
}

// ── Plans and the launch sale ─────────────────────────────────────────────

const PlanForm = z.object({
  name: text(80),
  short: text(30),
  price: z.coerce.number().int().min(1).max(999),
  pitch: text(300),
  includes: z
    .string()
    .transform((s) => s.split("\n").map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(200)).min(1).max(12)),
});

export async function savePlan(form: FormData) {
  await guard();
  const key = str(form, "key") as PlanKey;
  if (!PLAN_KEYS.includes(key)) redirect("/admin/pricing?error=bad");
  const parsed = PlanForm.safeParse(Object.fromEntries(["name", "short", "price", "pitch", "includes"].map((k) => [k, str(form, k)])));
  if (!parsed.success) redirect(`/admin/pricing?error=plan#${key}`);
  const { salePrice } = (await getSiteConfig()).plans[key];
  await db().plan.upsert({ where: { key }, create: { key, ...parsed.data, salePrice }, update: parsed.data });
  refreshSiteConfig();
  redirect(`/admin/pricing?saved=${key}#${key}`);
}

export async function resetPlan(form: FormData) {
  await guard();
  const key = str(form, "key") as PlanKey;
  if (PLAN_KEYS.includes(key)) await db().plan.deleteMany({ where: { key } });
  refreshSiteConfig();
  redirect(`/admin/pricing?saved=${key}#${key}`);
}

const when = (iso: string) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
};
const salePriceField = z.union([z.literal("").transform(() => null), z.coerce.number().int().min(1).max(999)]);

export async function saveSale(form: FormData) {
  await guard();
  const config = await getSiteConfig();
  if (str(form, "end") === "1") {
    await db().settings.upsert({ where: { id: 1 }, create: { id: 1, saleEndsAt: null }, update: { saleEndsAt: null } });
    refreshSiteConfig();
    redirect("/admin/pricing?saved=sale#sale");
  }
  const label = text(40).safeParse(str(form, "saleLabel"));
  const startsAt = when(str(form, "startsAt"));
  const endsAt = when(str(form, "endsAt"));
  if (!label.success) redirect("/admin/pricing?error=sale-label#sale");
  if (startsAt === undefined || endsAt === undefined || !endsAt || endsAt.getTime() < Date.now() || (startsAt && startsAt >= endsAt))
    redirect("/admin/pricing?error=sale-date#sale");
  const sale: Partial<Record<PlanKey, number | null>> = {};
  for (const k of PLAN_KEYS) {
    const v = salePriceField.safeParse(str(form, `sale-${k}`));
    if (!v.success || (v.data !== null && v.data >= config.plans[k].price)) redirect("/admin/pricing?error=sale-price#sale");
    sale[k] = v.data;
  }
  await db().$transaction([
    db().settings.upsert({
      where: { id: 1 },
      create: { id: 1, saleLabel: label.data, saleStartsAt: startsAt, saleEndsAt: endsAt },
      update: { saleLabel: label.data, saleStartsAt: startsAt, saleEndsAt: endsAt },
    }),
    ...PLAN_KEYS.map((k) => {
      const p = config.plans[k];
      const salePrice = sale[k] ?? null;
      const create = { key: k, name: p.name, short: p.short, price: p.price, pitch: p.pitch, includes: p.includes, salePrice };
      return db().plan.upsert({ where: { key: k }, create, update: { salePrice } });
    }),
  ]);
  refreshSiteConfig();
  redirect("/admin/pricing?saved=sale#sale");
}

// ── Site settings ─────────────────────────────────────────────────────────

const EmailField = z.union([z.literal(""), z.string().trim().toLowerCase().email().max(120)]);

export async function saveContact(form: FormData) {
  await guard();
  const v = EmailField.safeParse(str(form, "contactEmail").trim());
  if (!v.success) redirect("/admin/settings?error=email#contact");
  const contactEmail = v.data || null;
  // The first save of settings also stores today's sale, so the sale doesn't change by saving an email.
  const c = await getSiteConfig();
  await db().settings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      contactEmail,
      saleLabel: c.saleLabel,
      saleStartsAt: c.saleStartsAt ? new Date(c.saleStartsAt) : null,
      saleEndsAt: c.saleEndsAt ? new Date(c.saleEndsAt) : null,
    },
    update: { contactEmail },
  });
  refreshSiteConfig();
  redirect("/admin/settings?saved=1#contact");
}

// ── Discount codes ────────────────────────────────────────────────────────

const optInt = (min: number, max: number) => z.union([z.literal("").transform(() => null), z.coerce.number().int().min(min).max(max)]);

const CodeForm = z
  .object({
    code: z.string().transform(cleanCode).pipe(z.string().min(3)),
    kind: z.enum(["percent", "amount"]),
    value: z.coerce.number().int().min(1).max(999),
    plan: z.enum(["all", ...PLAN_KEYS]),
    maxUses: optInt(1, 100000),
    stackWithSale: z.boolean(),
    active: z.boolean(),
    forReturning: z.boolean(),
  })
  .refine((c) => c.kind === "amount" || c.value <= 90, { message: "percent" });

function codeData(form: FormData) {
  const parsed = CodeForm.safeParse({
    ...Object.fromEntries(["code", "kind", "value", "plan", "maxUses"].map((k) => [k, str(form, k)])),
    stackWithSale: form.get("stackWithSale") === "on",
    active: form.get("active") === "on",
    forReturning: form.get("forReturning") === "on",
  });
  const startsAt = when(str(form, "startsAt"));
  const endsAt = when(str(form, "endsAt"));
  if (!parsed.success || startsAt === undefined || endsAt === undefined || (startsAt && endsAt && startsAt >= endsAt)) return null;
  const { kind, value, ...rest } = parsed.data;
  return { ...rest, percentOff: kind === "percent" ? value : null, amountOff: kind === "amount" ? value : null, startsAt, endsAt };
}

export async function addCode(form: FormData) {
  await guard();
  const data = codeData(form);
  if (!data) redirect("/admin/discounts?error=code#add");
  if (await db().discountCode.findUnique({ where: { code: data.code } })) redirect("/admin/discounts?error=taken#add");
  await db().discountCode.create({ data });
  refreshSiteConfig();
  redirect(`/admin/discounts?saved=1`);
}

export async function updateCode(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (str(form, "delete") === "1") {
    await db().discountCode.deleteMany({ where: { id } });
    refreshSiteConfig();
    redirect("/admin/discounts?saved=1");
  }
  const data = codeData(form);
  if (!data) redirect(`/admin/discounts?error=code#${id}`);
  const clash = await db().discountCode.findUnique({ where: { code: data.code } });
  if (clash && clash.id !== id) redirect(`/admin/discounts?error=taken#${id}`);
  await db().discountCode.updateMany({ where: { id }, data });
  refreshSiteConfig();
  redirect(`/admin/discounts?saved=1#${id}`);
}

// ── Shop (affiliate) links ────────────────────────────────────────────────

const LinkForm = z.object({
  shopKey: z.enum(SHOP_KEYS),
  season: z.enum(["all", ...SEASON_KEYS]),
  tier: z.enum(Object.keys(TIER_LABEL) as [keyof typeof TIER_LABEL, ...(keyof typeof TIER_LABEL)[]]),
  market: z.enum(["global", "local"]),
  label: text(120),
  url: z
    .string()
    .trim()
    .max(2000)
    .refine((u) => {
      try {
        return new URL(u).protocol === "https:";
      } catch {
        return false;
      }
    }),
  active: z.boolean(),
});

const linkData = (form: FormData) =>
  LinkForm.safeParse({
    ...Object.fromEntries(["shopKey", "season", "tier", "market", "label", "url"].map((k) => [k, str(form, k)])),
    active: form.get("active") === "on",
  });

export async function addLink(form: FormData) {
  await guard();
  const parsed = linkData(form);
  if (!parsed.success) redirect("/admin/links?error=link#add");
  await db().affiliateLink.create({ data: parsed.data });
  refreshSiteConfig();
  redirect(`/admin/links?saved=1#${parsed.data.shopKey}`);
}

export async function updateLink(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (str(form, "delete") === "1") {
    await db().affiliateLink.deleteMany({ where: { id } });
    refreshSiteConfig();
    redirect("/admin/links?saved=1");
  }
  const parsed = linkData(form);
  if (!parsed.success) redirect(`/admin/links?error=link#${id}`);
  await db().affiliateLink.updateMany({ where: { id }, data: parsed.data });
  refreshSiteConfig();
  redirect(`/admin/links?saved=1#${id}`);
}
