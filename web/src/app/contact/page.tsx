import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";
import { getBusiness } from "@/lib/business";
import { getSiteConfig } from "@/lib/site-config-server";

// Reads the business details from the server settings on each visit.
export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: "Contact", description: "How to reach Archelle about a report, a refund or your data.", path: "/contact" });

export default async function ContactPage() {
  const b = getBusiness();
  const email = (await getSiteConfig()).contactEmail;
  return (
    <LegalPage title="Contact" updated="17 December 2026">
      <p>
        Questions about your report, a payment, a refund or your data? Write to us and a real person will answer, usually
        within two business days.
      </p>
      <dl className="grid gap-4 rounded-card border border-line bg-cream p-6">
        <div>
          <dt className="label-caps text-gold-deep">Email</dt>
          <dd className="mt-1">
            {email ? (
              <a href={`mailto:${email}`} className="underline decoration-gold underline-offset-4">
                {email}
              </a>
            ) : (
              "Our support address is being set up."
            )}
          </dd>
        </div>
        {b.name && (
          <div>
            <dt className="label-caps text-gold-deep">Who runs Archelle</dt>
            <dd className="mt-1">{b.name}</dd>
          </div>
        )}
        {b.address && (
          <div>
            <dt className="label-caps text-gold-deep">Address</dt>
            <dd className="mt-1 whitespace-pre-line">{b.address}</dd>
          </div>
        )}
      </dl>
      <h2>When you write</h2>
      <ul>
        <li>For a refund or a free remake, include the email you paid with and the order number from your receipt.</li>
        <li>To delete your report, include its private link, or delete it yourself from the report page.</li>
      </ul>
      <p>
        See also our{" "}
        <Link href="/refunds" className="underline decoration-gold underline-offset-4">Refunds</Link>,{" "}
        <Link href="/terms" className="underline decoration-gold underline-offset-4">Terms</Link> and{" "}
        <Link href="/privacy" className="underline decoration-gold underline-offset-4">Privacy</Link> pages.
      </p>
    </LegalPage>
  );
}
