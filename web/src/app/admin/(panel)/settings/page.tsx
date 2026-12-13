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

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Settings</h1>
      {!hasDb && <NoDatabase />}
      {saved && <Notice kind="ok">Saved. The site shows it now.</Notice>}
      {error && <Notice kind="error">{ERRORS[error] ?? ERRORS.email}</Notice>}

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
