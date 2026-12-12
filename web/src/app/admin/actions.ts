"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { SHOP_KEYS, TIER_LABEL } from "@/lib/affiliate";
import { endAdminSession, passwordMatches, requireAdmin, startAdminSession } from "@/lib/admin-auth";
import { db, hasDb } from "@/lib/db";
import { PLAN_KEYS, type PlanKey } from "@/lib/plans";
import { SEASON_KEYS } from "@/lib/report-library";
import { refreshSiteConfig } from "@/lib/site-config-server";

const text = (max: number) => z.string().trim().min(1).max(max);
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function login(form: FormData) {
  if (!passwordMatches(str(form, "password"))) {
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

const PlanForm = z
  .object({
    name: text(80),
    short: text(30),
    price: z.coerce.number().int().min(1).max(999),
    salePrice: z.union([z.literal("").transform(() => null), z.coerce.number().int().min(1).max(999)]),
    pitch: text(300),
    includes: z
      .string()
      .transform((s) => s.split("\n").map((l) => l.trim()).filter(Boolean))
      .pipe(z.array(z.string().max(200)).min(1).max(12)),
  })
  .refine((p) => p.salePrice === null || p.salePrice < p.price, { message: "sale" });

export async function savePlan(form: FormData) {
  await guard();
  const key = str(form, "key") as PlanKey;
  if (!PLAN_KEYS.includes(key)) redirect("/admin/pricing?error=bad");
  const parsed = PlanForm.safeParse(Object.fromEntries(["name", "short", "price", "salePrice", "pitch", "includes"].map((k) => [k, str(form, k)])));
  if (!parsed.success) redirect(`/admin/pricing?error=${parsed.error.issues.some((i) => i.message === "sale") ? "sale-price" : "plan"}#${key}`);
  await db().plan.upsert({ where: { key }, create: { key, ...parsed.data }, update: parsed.data });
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

export async function saveSale(form: FormData) {
  await guard();
  const end = str(form, "end") === "1";
  const iso = str(form, "endsAt");
  const at = end || !iso ? null : new Date(iso);
  if (at && (Number.isNaN(at.getTime()) || at.getTime() < Date.now())) redirect("/admin/pricing?error=sale-date#sale");
  await db().settings.upsert({ where: { id: 1 }, create: { id: 1, saleEndsAt: at }, update: { saleEndsAt: at } });
  refreshSiteConfig();
  redirect("/admin/pricing?saved=sale#sale");
}

// ── Shop (affiliate) links ────────────────────────────────────────────────

const LinkForm = z.object({
  shopKey: z.enum(SHOP_KEYS),
  season: z.enum(["all", ...SEASON_KEYS]),
  tier: z.enum(Object.keys(TIER_LABEL) as [keyof typeof TIER_LABEL, ...(keyof typeof TIER_LABEL)[]]),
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
    ...Object.fromEntries(["shopKey", "season", "tier", "label", "url"].map((k) => [k, str(form, k)])),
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
