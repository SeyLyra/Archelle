import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/LegalPage";

// Plain-English draft. Have a lawyer check it for the countries you sell in before launch.

export const metadata = {
  title: "Privacy · Archelle",
  description: "How Archelle handles your photos and answers.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated="11 December 2026">
      <p>
        Archelle asks for photos of your face, so we want to be clear about what happens to them. The short version: your
        photos are used to make your report, we do not keep them on our servers, and your report lives on your own device.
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
          <strong>Basic technical data.</strong> Like every website, our host receives your IP address and browser
          details when you visit.
        </li>
      </ul>
      <p>We do not ask for your name, and we do not use advertising or tracking cookies.</p>

      <h2>How your photos are used</h2>
      <p>
        When you create a report, your photos and answers are sent over an encrypted connection to our server. Our server
        passes them to AI services that read your colouring and features and, in the Signature report, make the AI
        pictures of you:
      </p>
      <ul>
        <li>OpenRouter, which routes the request to the AI provider,</li>
        <li>Anthropic (Claude), which writes your analysis,</li>
        <li>an AI image service (currently Krea or Microsoft), which makes the AI pictures.</li>
      </ul>
      <p>
        We ask these services not to store your photos or use them for training, and to use only providers that do not
        keep the data. Some providers may still hold a request for a short time for safety and abuse checks, as their own
        privacy policies explain.
      </p>
      <p>
        Our server does not save your photos. Once your report is made, they are gone from our side. We never sell your
        photos or data, and we never use them for advertising.
      </p>

      <h2>Where your report is kept</h2>
      <p>
        Your report, including your selfie, is saved in your own browser on this device. AI pictures are saved there too.
        We cannot see them, and they do not follow you to another device. If you clear your browser data, they are deleted.
      </p>

      <h2>Deleting your data</h2>
      <p>
        On your report page, tap <strong>Remove my report and photos from this device</strong> to delete the report, your photos and your AI
        pictures from this device. You can also clear this site&apos;s data in your browser settings. Because we do not
        keep your photos, there is nothing more to delete on our side.
      </p>

      <h2>Technical data and security</h2>
      <p>
        To stop people from overusing the service, our server remembers your IP address for up to an hour to count how many
        reports it has made. Our host, Vercel, keeps standard server logs for security and to keep the site running.
      </p>

      <h2>Age</h2>
      <p>
        Archelle is for people aged 18 and over. Please do not upload photos of anyone else, and never of a child.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to ask what data we hold about you, to correct it or to delete
        it. Since your report and photos stay on your device, you can do most of this yourself as described above. For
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
