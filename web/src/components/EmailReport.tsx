"use client";

import { useState } from "react";

const MESSAGES: Record<string, string> = {
  bad_email: "That doesn't look like an email address. Please check it.",
  too_many: "We've already sent this link a few times. Please check your inbox and spam folder.",
  not_configured: "Email isn't switched on yet. Please bookmark this page or download the PDF for now.",
  default: "We couldn't send it just now. Please try again in a minute.",
};

/** Emails her the private link to her report, so she can open it on any device. */
export function EmailReport({ slug, token, delivered }: { slug: string; token: string; delivered?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | string>("idle");
  const [another, setAnother] = useState(false);

  if (delivered && !another && state === "idle") {
    return (
      <div role="status" className="max-w-[40ch] text-[16px]">
        <p>
          <span className="text-gold-deep" aria-hidden="true">✓ </span>
          We&apos;ve emailed your report link to <strong className="font-medium">{delivered}</strong>. If it&apos;s not there in a few
          minutes, check your spam folder.
        </p>
        <button
          type="button"
          onClick={() => setAnother(true)}
          className="mt-2 inline-flex min-h-[44px] items-center text-[15px] text-espresso underline decoration-gold underline-offset-4"
        >
          Send it to another address
        </button>
      </div>
    );
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const r = await fetch(`/api/reports/${slug}/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email }),
    }).catch(() => null);
    const body = (await r?.json().catch(() => ({}))) as { error?: string } | undefined;
    setState(r?.ok ? "sent" : body?.error ?? "default");
  }

  if (state === "sent") {
    return (
      <p role="status" className="max-w-[36ch] text-[16px]">
        Sent to <strong className="font-medium">{email}</strong>. If it&apos;s not there in a few minutes, check your spam folder.
      </p>
    );
  }

  return (
    <form onSubmit={send} className="w-full max-w-[400px] text-left">
      <label htmlFor="report-email" className="label-caps block text-espresso">
        Email me the link
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="report-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-[48px] min-w-0 flex-1 rounded-card border border-line bg-ivory px-4 text-[16px] outline-none focus:border-gold"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="min-h-[48px] shrink-0 rounded-card bg-gold px-5 text-[16px] font-medium text-espresso disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
      {state !== "idle" && state !== "sending" && (
        <p role="alert" className="mt-2 text-[15px]">
          {MESSAGES[state] ?? MESSAGES.default}
        </p>
      )}
      <p className="mt-2 text-[13px] text-taupe">We only use it to send this link.</p>
    </form>
  );
}
