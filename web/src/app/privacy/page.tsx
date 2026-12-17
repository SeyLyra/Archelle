import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { getBusiness } from "@/lib/business";
import { ContactLine, LegalPage } from "@/components/LegalPage";

// Plain-English draft. Have a lawyer check it for the countries you sell in before launch.

// Reads the business details from the server settings on each visit.
export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: "Privacy", description: "How Archelle handles your photos and answers.", path: "/privacy" });

export default function PrivacyPage() {
  const { paymentPartner } = getBusiness();
  return (
    <LegalPage title="Privacy" updated="17 December 2026">
      <p>
        Archelle asks for photos of your face, so we want to be clear about what happens to them. The short version: your
        photos are used to make your report, we do not keep them on our servers, and your photos and AI pictures stay on your
        own device. Only your report&apos;s text is saved with us, under a private link.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your quiz answers.</strong> The free quiz runs in your browser. Your answers are kept in this browser
          tab only while you take it.
        </li>
        <li>
          <strong>Your photos.</strong> The selfies you add for a personal report, and the full-length photo if you choose
          to add one for outfit pictures.
        </li>
        <li>
          <strong>A few report questions,</strong> such as how your skin reacts to the sun and the colour of your veins.
        </li>
        <li>
          <strong>Your email address,</strong> so we can send you the private link to your report. We use it only for that:
          no newsletters and no marketing.
        </li>
        <li>
          <strong>Basic technical data.</strong> Like every website, our host receives your IP address and browser
          details when you visit.
        </li>
      </ul>
      <p>We do not ask for your name, and we do not use advertising or tracking cookies.</p>

      <h2>How your photos are used</h2>
      <p>
        When you create a report, your photos and answers are sent over an encrypted connection to our server. Our server
        passes them to AI services that read your colouring and features and make the AI pictures of you:
      </p>
      <ul>
        <li>OpenRouter, which routes the request to the AI provider,</li>
        <li>Anthropic (Claude), which writes your analysis,</li>
        <li>OpenAI, which makes your AI pictures,</li>
        <li>Resend, which sends the email with your report link.</li>
      </ul>
      <p>
        None of these services may use your photos for training. For your analysis, we only use providers that keep
        nothing. OpenAI, which makes the AI pictures, may keep a request for up to 30 days to check for abuse, then
        deletes it, as its own privacy policy explains.
      </p>
      <p>
        Our server does not save your photos. Once your report is made, they are gone from our side. We never sell your
        photos or data, and we never use them for advertising.
      </p>

      <h2>No facial recognition</h2>
      <p>
        Archelle never tries to find out who you are, and never compares your face with anyone else&apos;s. To place
        makeup on your photo, your browser marks points such as the corners of your eyes and lips. This happens on your
        own device, only for your own photo, and those points are not used to identify you. You upload your photos
        yourself and agree to this use before your report is made, and you can delete everything at any time.
      </p>

      <h2>Payments</h2>
      <p>
        When you buy a report, the checkout is run by our payment partner{paymentPartner ? `, ${paymentPartner}` : ""},
        which acts as the merchant of record. It receives your payment details and billing address; we never see or store
        your card number. It handles your payment under its own privacy policy, and tells us only what we need to deliver
        your report, such as your email and order number.
      </p>

      <h2>Where your report is kept</h2>
      <p>
        <strong>On your device:</strong> your report, your selfie and your AI pictures are saved in your browser. We cannot
        see your photos, and they do not follow you to another device. If you clear your browser data, they are deleted
        from it.
      </p>
      <p>
        <strong>With us, as text only:</strong> so you can open your report on any device, we save its results (your
        archetype, undertone, season, face shape, features and your answers about your style and climate) on our server,
        under a private link that is very hard to guess. Anyone who has the link can read it, so keep it to yourself. We
        never save your photos or AI pictures there. We keep the email address you gave us with the
        report and use it only to send you its link.
      </p>

      <h2>Deleting your data</h2>
      <p>
        On your report page, on the device you made it on, tap <strong>Delete my report and photos</strong>. This deletes
        the report, your photos and your AI pictures from that device, and deletes the report and any email address from
        our server, so its link stops working. You can also write to <ContactLine /> with your report link and we&apos;ll
        delete it for you.
      </p>

      <h2>Technical data and security</h2>
      <p>
        To stop people from overusing the service, our server remembers your IP address for up to an hour to count how many
        reports it has made. Our hosting provider, Hetzner, keeps standard server logs for security and to keep the site running.
      </p>

      <h2>Age</h2>
      <p>
        Archelle is for people aged 18 and over. Please do not upload photos of anyone else, and never of a child.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to ask what data we hold about you, to correct it or to delete
        it. Since your photos stay on your device and you can delete your report yourself as described above, you can do
        most of this on your own. For
        anything else, write to <ContactLine />.
      </p>

      <h2>Changes</h2>
      <p>
        If we change how we handle your data, we will update this page and the date at the top. See also our{" "}
        <Link href="/terms" className="underline decoration-gold underline-offset-4">
          Terms
        </Link>
        .
      </p>
    </LegalPage>
  );
}
