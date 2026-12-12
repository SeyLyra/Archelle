"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { PlanKey } from "@/lib/plans";

export type AppliedCode = {
  code: string;
  description: string;
  prices: Record<PlanKey, { price: number; withCode: boolean }>;
};

const PROBLEM: Record<string, string> = {
  not_found: "We couldn't find that code. Please check the spelling.",
  not_started: "That code isn't active yet.",
  expired: "That code has ended.",
  used_up: "That code has been used up.",
  error: "We couldn't check codes just now. Please try again in a minute.",
};

/** "Have a discount code?" A link like ?code=WELCOME10 fills it in and applies it. */
export function DiscountCodeBox({ onChange }: { onChange: (c: AppliedCode | null) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState<AppliedCode | null>(null);
  const tried = useRef(false);

  async function apply(code: string) {
    if (!code.trim()) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/discount", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await r.json();
      if (data.ok) {
        const a: AppliedCode = { code: data.code, description: data.description, prices: data.prices };
        setApplied(a);
        onChange(a);
      } else setError(PROBLEM[data.problem] ?? PROBLEM.not_found);
    } catch {
      setError(PROBLEM.error);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      setOpen(true);
      setValue(code);
      apply(code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (applied)
    return (
      <p role="status" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
        <span className="label-caps rounded-chip border border-gold px-2 py-0.5 text-espresso">{applied.code}</span>
        <span>{applied.description} applied.</span>
        <button
          type="button"
          onClick={() => {
            setApplied(null);
            setValue("");
            onChange(null);
          }}
          className="min-h-[44px] text-taupe underline underline-offset-4"
        >
          Remove
        </button>
      </p>
    );

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 min-h-[44px] text-[15px] text-espresso underline decoration-gold underline-offset-4">
        Have a discount code?
      </button>
    );

  return (
    <div className="mt-3">
      <label htmlFor={id} className="mb-1 block text-[15px] font-medium">
        Discount code
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply(value);
            }
          }}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={32}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className="min-h-[48px] w-full max-w-[260px] rounded-card border border-line bg-ivory px-3 text-[16px] uppercase focus:border-espresso"
        />
        <button
          type="button"
          onClick={() => apply(value)}
          disabled={busy || !value.trim()}
          className="min-h-[48px] rounded-card border border-espresso/25 px-5 text-[15px] text-espresso transition-colors hover:border-espresso disabled:opacity-50"
        >
          {busy ? "Checking…" : "Apply"}
        </button>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-2 text-[14px] text-[#7a2e1e]">
          {error}
        </p>
      )}
    </div>
  );
}
