import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { getBusiness } from "@/lib/business";
import { ContactLine, LegalPage } from "@/components/LegalPage";

// Plain-English draft. Have a lawyer check it for the countries you sell in before launch.

// Reads the business details from the server settings on each visit.
export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: "Terms", description: "The terms for using Archelle.", path: "/terms" });

export default function TermsPage() {
  const b = getBusiness();
  return (
    <LegalPage title="Terms" updated="17 December 2026">
      <p>
        These terms explain the rules for using Archelle. By using the site or creating a report, you agree to them. Please
        also read our{" "}
        <Link href="/privacy" className="underline decoration-gold underline-offset-4">
          Privacy
        </Link>{" "}
        page.
      </p>

      <h2>Who we are</h2>
      <p>
        Archelle is run by {b.name ?? "the Archelle team"}
        {b.address ? `, ${b.address.replace(/\n/g, ", ")}` : ""}. You can reach us at <ContactLine />.
      </p>

      <h2>Who can use Archelle</h2>
      <p>You must be 18 or older to create a personal report.</p>

      <h2>Your photos</h2>
      <ul>
        <li>Only upload photos of yourself.</li>
        <li>Do not upload photos of other people, of children, or anything unlawful or explicit.</li>
        <li>
          Your photos stay yours. You let us use them only to make your report and your AI pictures, as our Privacy page
          describes.
        </li>
      </ul>

      <h2>What your report is, and is not</h2>
      <ul>
        <li>
          Your archetype, colours and looks are style suggestions made by AI from your answers and photos. They are an
          estimate, not a fact, and lighting, camera and screen colours can change the result.
        </li>
        <li>
          Archelle is not medical or skin-care advice. If you have a skin condition or allergy, check product ingredients
          and talk to a professional.
        </li>
        <li>
          AI pictures are made by a computer. They can change details of your face, body or background, and they are not a
          real photo of you.
        </li>
        <li>Shade names and colour swatches are a guide. Real products can look different on your skin.</li>
      </ul>

      <h2>Using AI pictures</h2>
      <p>
        You may save and share the AI pictures of yourself for personal use. Do not use them to pretend to be someone else
        or to mislead people.
      </p>

      <h2>Fair use</h2>
      <p>
        Please do not misuse the service: no automated scraping, no trying to get around limits or invite codes, and no
        attempts to break or overload the site. We may block access if this happens.
      </p>

      <h2>Buying a report</h2>
      <ul>
        <li>
          The price and what each report includes are shown on our{" "}
          <Link href="/pricing" className="underline decoration-gold underline-offset-4">
            Pricing
          </Link>{" "}
          page and before you pay. Prices are in US dollars. It is a one-time payment, with no subscription.
        </li>
        <li>
          Our order process is run by our payment partner{b.paymentPartner ? `, ${b.paymentPartner}` : ""}, which is the
          merchant of record for your order: it sells the report to you, takes the payment, adds any sales tax due where
          you live, and handles billing questions together with us.
        </li>
        <li>
          Your report is digital. It is made automatically from your photos and answers straight after you pay, opens in
          your browser, and its private link is emailed to you. Nothing is posted to you.
        </li>
        <li>
          Our{" "}
          <Link href="/refunds" className="underline decoration-gold underline-offset-4">
            Refunds
          </Link>{" "}
          page explains the free remake and when you can get your money back.
        </li>
      </ul>

      <h2>Our content</h2>
      <p>
        The archetypes, writing, card illustrations and design of Archelle belong to us. You may share your result card and
        report for personal use, but please do not copy or resell our content.
      </p>

      <h2>No guarantee</h2>
      <p>
        We work hard to make Archelle helpful, but it is provided as it is. We cannot promise that it will always be
        available or error-free, or that every suggestion will suit you. To the extent the law allows, we are not
        responsible for losses that come from using it, such as the cost of products you choose to buy.
      </p>

      <h2>Law</h2>
      <p>
        {b.country ? `These terms are governed by the laws of ${b.country}. ` : ""}This does not take away any rights you
        have under the consumer laws of the country where you live.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms from time to time. We will change the date at the top when we do. Questions? Write to{" "}
        <ContactLine />.
      </p>
    </LegalPage>
  );
}
