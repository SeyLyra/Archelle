"use client";

import { useActionState } from "react";
import { testTotp } from "@/app/admin/actions";
import { field, labelCls, quietBtn } from "@/components/admin/ui";

/** Settings → Two-step sign-in, while it's off: scan, test, then save the secret on your host. */
export function TotpSetup({ secret, qrSvg }: { secret: string; qrSvg: string }) {
  const [state, action, pending] = useActionState(testTotp, { ok: null });
  const grouped = secret.match(/.{1,4}/g)?.join(" ") ?? secret;
  return (
    <ol className="grid gap-5 text-[15px]">
      <li>
        <p className="font-medium">1. Scan this with an authenticator app</p>
        <p className="text-taupe">Google Authenticator, Microsoft Authenticator, 1Password or Authy all work.</p>
        <div
          className="mt-3 w-[188px] rounded-card border border-line bg-white p-2"
          role="img"
          aria-label="QR code for your authenticator app"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
        <p className="mt-3 text-taupe">Can&apos;t scan? Type this key into the app instead:</p>
        <p className="mt-1 break-all font-mono text-[15px] tracking-wide" data-testid="totp-secret">
          {grouped}
        </p>
      </li>
      <li>
        <p className="font-medium">2. Check it works</p>
        <form action={action} className="mt-2 flex flex-wrap items-end gap-3">
          <input type="hidden" name="secret" value={secret} />
          <div>
            <label htmlFor="totp-test" className={labelCls}>Code from the app</label>
            <input
              id="totp-test"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              required
              className={`${field} w-[150px] tracking-[0.3em]`}
            />
          </div>
          <button type="submit" className={quietBtn} disabled={pending}>
            {pending ? "Checking…" : "Check code"}
          </button>
        </form>
        {state.ok === true && <p role="status" className="mt-2 text-gold-deep">✓ That code works. Go on to step 3.</p>}
        {state.ok === false && (
          <p role="alert" className="mt-2 text-[#7a2e1e]">That code didn&apos;t match. Wait for a fresh code and try again.</p>
        )}
      </li>
      <li>
        <p className="font-medium">3. Turn it on</p>
        <p className="text-taupe">
          On your host (Vercel → Settings → Environment Variables, or your <code>.env</code> file with Docker), add{" "}
          <code className="text-espresso">ADMIN_TOTP_SECRET</code> with the key above, then redeploy. You&apos;ll be signed out,
          and from then on sign-in asks for a code. Keep the app on your phone: without it you can&apos;t sign in until you
          remove that setting.
        </p>
        <p className="mt-2 text-taupe">This page shows a new key each time it loads, so use the one you scanned.</p>
      </li>
    </ol>
  );
}
