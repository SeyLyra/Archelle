import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/LegalPage";

// Plain-English draft. Have a lawyer check it for the countries you sell in before launch.

// Reads the contact email from the server settings on each visit.
export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: "Refunds", description: "The free remake, and when you can get your money back.", path: "/refunds" });

export default function RefundsPage() {
  return (
    <LegalPage title="Refunds" updated="13 December 2026">
      <p>
        Your report is made just for you, from your own photos, the moment you pay. That&apos;s why we start with a free
        remake, and refund your money when something went wrong on our side.
      </p>

      <h2>A free remake, once</h2>
      <p>
        If your photos were too dark, blurry or shadowed and your colours don&apos;t feel right, you can make your report
        again once, free, with new photos. You keep the same plan. Write to <ContactLine /> and we&apos;ll set it up.
      </p>
      <p>For the best result, take your selfie facing a window in daylight, bare-faced, with your hair back.</p>

      <h2>When you get your money back</h2>
      <ul>
        <li>We couldn&apos;t make your report, or it stopped part-way and we can&apos;t fix it.</li>
        <li>You were charged twice, or charged by mistake.</li>
        <li>What you got is clearly different from what the plan said it includes.</li>
      </ul>
      <p>Ask within 14 days of buying, and we&apos;ll refund the full price.</p>

      <h2>When we usually don&apos;t refund</h2>
      <p>
        If your report was made as described and you simply changed your mind, we usually can&apos;t refund it, because it
        was made just for you and its AI pictures were already created. If a result didn&apos;t suit you, the free remake is
        there for that. Not sure? Write to us anyway: we read every message.
      </p>

      <h2>If you live in the EU or UK</h2>
      <p>
        When you pay, you agree that your report starts straight away. This means the usual 14-day right to cancel ends
        once your report has been made. It doesn&apos;t affect your rights if the report is faulty or not as described.
      </p>

      <h2>How to ask</h2>
      <p>
        Write to <ContactLine /> with the email you paid with and your order number from the receipt. Payments are handled
        by our payment partner (the merchant of record), which sends the money back to the card or account you paid with. How long it takes to
        appear depends on your bank.
      </p>
      <p>
        See also our{" "}
        <Link href="/terms" className="underline decoration-gold underline-offset-4">
          Terms
        </Link>
        .
      </p>
    </LegalPage>
  );
}
