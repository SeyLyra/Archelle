import { addLink, updateLink } from "@/app/admin/actions";
import { Card, NoDatabase, Notice, field, labelCls, primaryBtn, quietBtn } from "@/components/admin/ui";
import { SHOP_KEYS, TIER_LABEL, AFFILIATE_NOTE, MARKET_LABEL, type ShopKey } from "@/lib/affiliate";
import { requireAdmin } from "@/lib/admin-auth";
import { db, hasDb } from "@/lib/db";
import { SEASON_KEYS, SEASONS } from "@/lib/report-library";

const ROW_LABEL: Record<ShopKey, string> = {
  foundation: "Foundation",
  bronzer: "Bronzer",
  blush: "Blush",
  highlighter: "Highlighter",
  eyeshadow: "Eyeshadow",
  liner: "Eyeliner",
  brows: "Brows",
  lipEveryday: "Everyday lip",
  lipStatement: "Statement lip",
};
const seasonName = (s: string) => (s === "all" ? "Every season" : (SEASONS[s as keyof typeof SEASONS]?.name ?? s));

function Fields({ v, id }: { v?: { shopKey: string; season: string; tier: string; market: string; label: string; url: string; active: boolean }; id: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <div>
        <label htmlFor={`${id}-row`} className={labelCls}>Shade-list row</label>
        <select id={`${id}-row`} name="shopKey" defaultValue={v?.shopKey ?? "foundation"} className={field}>
          {SHOP_KEYS.map((k) => <option key={k} value={k}>{ROW_LABEL[k]}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-season`} className={labelCls}>Season</label>
        <select id={`${id}-season`} name="season" defaultValue={v?.season ?? "all"} className={field}>
          <option value="all">Every season</option>
          {SEASON_KEYS.map((s) => <option key={s} value={s}>{SEASONS[s].name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-tier`} className={labelCls}>Price level</label>
        <select id={`${id}-tier`} name="tier" defaultValue={v?.tier ?? "budget"} className={field}>
          {Object.entries(TIER_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-market`} className={labelCls}>Market</label>
        <select id={`${id}-market`} name="market" defaultValue={v?.market ?? "global"} className={field}>
          {Object.entries(MARKET_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <div className="sm:col-span-4">
        <label htmlFor={`${id}-label`} className={labelCls}>Product name</label>
        <input id={`${id}-label`} name="label" defaultValue={v?.label} required maxLength={120} placeholder="Brand name, product and shade" className={field} />
      </div>
      <div className="sm:col-span-4">
        <label htmlFor={`${id}-url`} className={labelCls}>Affiliate link</label>
        <input id={`${id}-url`} name="url" type="url" defaultValue={v?.url} required pattern="https://.*" placeholder="https://" className={field} />
      </div>
      <label className="flex min-h-[44px] items-center gap-2 text-[15px]">
        <input type="checkbox" name="active" defaultChecked={v?.active ?? true} className="size-[18px] accent-espresso" />
        Show on reports
      </label>
    </div>
  );
}

export default async function Links({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const links = hasDb ? await db().affiliateLink.findMany({ orderBy: [{ shopKey: "asc" }, { season: "asc" }, { createdAt: "asc" }] }) : [];

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Shop links</h1>
      {!hasDb && <NoDatabase />}
      {saved && <Notice kind="ok">Saved. Reports show it now.</Notice>}
      {error && <Notice kind="error">Please fill in every box. The link must start with https://.</Notice>}

      <Card
        id="add"
        title="Add a link"
        note={<>These show under the matching row of her shade list: global brands first, then local brands, each cheapest first, with this note: “{AFFILIATE_NOTE}” Each click is counted. Tip: for each row, aim for one budget, one mid-range and one high-end product, and pick shades you have checked match that season.</>}
      >
        <form action={addLink} className="grid gap-4">
          <Fields id="new" />
          <div>
            <button type="submit" className={primaryBtn} disabled={!hasDb}>Add link</button>
          </div>
        </form>
      </Card>

      {SHOP_KEYS.filter((k) => links.some((l) => l.shopKey === k)).map((k) => (
        <Card key={k} id={k} title={ROW_LABEL[k]}>
          <div className="grid gap-4">
            {links.filter((l) => l.shopKey === k).map((l) => (
              <details key={l.id} id={l.id} className="scroll-mt-24 rounded-card border border-line bg-ivory p-4">
                <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[15px]">
                  <span>
                    <span className="font-medium">{l.label}</span>
                    <span className="text-taupe"> · {seasonName(l.season)} · {TIER_LABEL[l.tier as keyof typeof TIER_LABEL] ?? l.tier} · {l.market === "local" ? "Local" : "Global"}{l.active ? "" : " · hidden"}</span>
                  </span>
                  <span className="tabular-nums text-taupe">{l.clicks} clicks</span>
                </summary>
                <form action={updateLink} className="mt-4 grid gap-4">
                  <input type="hidden" name="id" value={l.id} />
                  <Fields id={l.id} v={l} />
                  <div className="flex flex-wrap gap-3">
                    <button type="submit" className={primaryBtn}>Save</button>
                    <button type="submit" name="delete" value="1" formNoValidate className={quietBtn}>Delete</button>
                  </div>
                </form>
              </details>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
