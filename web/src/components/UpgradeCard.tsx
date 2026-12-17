"use client";

import { useSiteConfig } from "@/components/SiteConfig";
import { priceNow } from "@/lib/site-config";
import { usePreviewTester } from "@/lib/use-preview-tester";

/** Shown in an Essential report where a Signature extra would be. */
export function UpgradeCard({ title, body, onUpgrade }: { title: string; body: string; onUpgrade?: () => void }) {
  const c = useSiteConfig();
  const tester = usePreviewTester();
  const p = c.plans.signature;
  const extra = Math.max(0, priceNow(c, "signature") - priceNow(c, "essential"));
  return (
    <div className="mt-8 rounded-card border border-gold bg-ivory p-6 sm:p-8">
      <p className="label-caps text-gold-deep">In {p.name}</p>
      <h3 className="mt-2 font-serif text-[28px] font-medium leading-tight">{title}</h3>
      <p className="mt-2 text-[16px]">{body}</p>
      {onUpgrade && (
        <div data-pdf-hide>
          <button
            type="button"
            onClick={onUpgrade}
            className="mt-6 min-h-[48px] rounded-card bg-gold px-6 text-[16px] font-medium text-espresso shadow-soft transition-colors hover:bg-gold/90"
          >
            Upgrade to Signature · +${extra}
          </button>
          {tester && <p className="mt-2 text-[14px] text-taupe">Test link: no payment is taken.</p>}
        </div>
      )}
    </div>
  );
}
