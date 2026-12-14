import { saveContact } from "@/app/admin/actions";
import { Card, NoDatabase, Notice, field, labelCls, primaryBtn } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { hasDb } from "@/lib/db";
import { getSiteConfig } from "@/lib/site-config-server";

const ERRORS: Record<string, string> = {
  email: "That doesn't look like an email address. Please check it, or leave the box empty.",
};

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const c = await getSiteConfig();
  const env = (k: string) => Boolean(process.env[k]?.trim());
  const site = process.env.SITE_URL?.trim() ?? "";
  const checks = [
    { label: "AI (OPENROUTER_API_KEY)", ok: env("OPENROUTER_API_KEY"), yes: "Photo readings and AI pictures are on.", no: "Reports can't be made until this is set." },
    { label: "Database (DATABASE_URL)", ok: hasDb, yes: "Prices, codes, links and report links are saved.", no: "The site uses built-in prices; report links and this admin can't save." },
    { label: "Site address (SITE_URL)", ok: site.startsWith("https://"), yes: `Links and Google use ${site}.`, no: "Set it to your real address, like https://yoursite.com." },
    { label: "Email (RESEND_API_KEY and EMAIL_FROM)", ok: env("RESEND_API_KEY") && env("EMAIL_FROM"), yes: "Shoppers can email themselves their report link.", no: "The email box says email isn't switched on yet." },
    { label: "Contact email", ok: Boolean(c.contactEmail), yes: `Shown as ${c.contactEmail}.`, no: "Add it below, so shoppers can reach you." },
    { label: "Open to everyone (PREVIEW_CODE empty)", ok: !env("PREVIEW_CODE"), yes: "Anyone can make a report.", no: "Invite-only: only people with your ?preview= link can make reports. Clear it to launch." },
  ];

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Settings</h1>
      {!hasDb && <NoDatabase />}
      {saved && <Notice kind="ok">Saved. The site shows it now.</Notice>}
      {error && <Notice kind="error">{ERRORS[error] ?? ERRORS.email}</Notice>}

      <Card title="Setup check" note="What your hosting settings have switched on. Values are never shown here. After changing a setting on your host, redeploy.">
        <ul className="grid gap-2 text-[15px]">
          {checks.map((c) => (
            <li key={c.label} className="flex gap-3">
              <span aria-hidden="true" className={c.ok ? "text-gold-deep" : "text-[#A3412F]"}>{c.ok ? "✓" : "✗"}</span>
              <span>
                <span className="font-medium">{c.label}</span>
                <span className="block text-[14px] text-taupe">{c.ok ? c.yes : c.no}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card
        id="contact"
        title="Contact email"
        note="Shoppers see this on the Terms, Privacy and Refunds pages, and use it to ask for a remake or a refund. Leave it empty to use CONTACT_EMAIL from your hosting settings."
      >
        <form action={saveContact} className="grid gap-4">
          <div>
            <label htmlFor="contactEmail" className={labelCls}>Email</label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              inputMode="email"
              autoComplete="off"
              defaultValue={c.contactEmail ?? ""}
              placeholder="hello@yoursite.com"
              className={field}
            />
          </div>
          <div>
            <button type="submit" className={primaryBtn} disabled={!hasDb}>Save</button>
          </div>
        </form>
      </Card>
    </div>
  );
}
