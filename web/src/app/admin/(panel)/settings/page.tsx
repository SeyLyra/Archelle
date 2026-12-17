import { saveContact } from "@/app/admin/actions";
import { Card, NoDatabase, Notice, field, labelCls, primaryBtn } from "@/components/admin/ui";
import QRCode from "qrcode";
import { TotpSetup } from "@/components/admin/TotpSetup";
import { adminSource, currentAdmin, requireAdmin, totpSecret, totpSecretBroken } from "@/lib/admin-auth";
import { newTotpSecret, otpauthUrl } from "@/lib/totp";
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
  const admin = await currentAdmin();
  const source = await adminSource();
  const twoStep = Boolean(totpSecret());
  const setupSecret = twoStep ? null : newTotpSecret();
  const qrSvg = setupSecret
    ? await QRCode.toString(otpauthUrl(setupSecret, admin?.email ?? "admin"), { type: "svg", margin: 1, color: { dark: "#2B2420", light: "#FFFFFF" } })
    : "";
  const checks = [
    { label: "Admin account (npm run seed)", ok: source === "accounts", yes: "You sign in with an account saved in the database (password scrambled).", no: "You sign in with ADMIN_EMAIL and ADMIN_PASSWORD from your hosting settings. Run npm run seed to make a proper account." },
    { label: "Two-step sign-in (ADMIN_TOTP_SECRET)", ok: twoStep, yes: "Sign-in asks for a code from your authenticator app.", no: totpSecretBroken() ? "ADMIN_TOTP_SECRET is set but isn't a valid key, so it's off. Copy the key again from below." : "Strongly recommended: set it up below." },
    { label: "AI (OPENROUTER_API_KEY)", ok: env("OPENROUTER_API_KEY"), yes: "Photo readings and AI pictures are on.", no: "Reports can't be made until this is set." },
    { label: "Database (DATABASE_URL)", ok: hasDb, yes: "Prices, codes, links and report links are saved.", no: "The site uses built-in prices; report links and this admin can't save." },
    { label: "Site address (SITE_URL)", ok: site.startsWith("https://"), yes: `Links and Google use ${site}.`, no: "Set it to your real address, like https://yoursite.com." },
    { label: "Email (RESEND_API_KEY and EMAIL_FROM)", ok: env("RESEND_API_KEY") && env("EMAIL_FROM"), yes: "Shoppers can email themselves their report link.", no: "The email box says email isn't switched on yet." },
    { label: "Contact email", ok: Boolean(c.contactEmail), yes: `Shown as ${c.contactEmail}.`, no: "Add it below, so shoppers can reach you." },
    { label: "Who sells it (BUSINESS_NAME)", ok: env("BUSINESS_NAME"), yes: "Shown on Contact and Terms. Payment providers check it matches your account.", no: "Payment providers need the site to name the seller: your business, or your full name." },
    { label: "Address (BUSINESS_ADDRESS, BUSINESS_COUNTRY)", ok: env("BUSINESS_ADDRESS") && env("BUSINESS_COUNTRY"), yes: "Shown on Contact and Terms.", no: "At least your city and country, as on your payment provider account." },
    { label: "Payment partner (PAYMENT_PARTNER)", ok: env("PAYMENT_PARTNER"), yes: "Named on Pricing, Terms and Privacy as merchant of record.", no: "Set it to Dodo Payments once you apply, so the pages name it." },
    {
      label: "Who can make reports",
      ok: Boolean(env("PREVIEW_CODE")) || process.env.OPEN_TO_PUBLIC !== "1",
      yes: env("PREVIEW_CODE")
        ? "Invite-only: only people with your ?preview= link can make reports. Your AI credit is safe."
        : "Locked: no one can make reports yet. Set PREVIEW_CODE to invite testers.",
      no: "Open to everyone (OPEN_TO_PUBLIC=1). Only do this once payment guards the reports, or anyone can spend your AI credit.",
    },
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
        id="two-step"
        title="Two-step sign-in"
        note="Even if someone learns your password, they can't get in without the 6-digit code on your phone."
      >
        {twoStep ? (
          <p className="text-[15px]">
            <span className="text-gold-deep">✓ On.</span> To turn it off or move to a new phone, remove ADMIN_TOTP_SECRET on your host and redeploy, then set it up again here.
          </p>
        ) : (
          <TotpSetup secret={setupSecret!} qrSvg={qrSvg} />
        )}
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
