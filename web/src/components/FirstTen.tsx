"use client";

import { useEffect, useState } from "react";
import { firstTen } from "@/lib/first-ten";
import type { Report } from "@/lib/report";
import { swatchStyle } from "@/lib/swatch-style";

/** "Your first 10": a tick-off shopping list from her palette. Ticks are kept in this browser. */
export function FirstTen({ report, saveKey }: { report: Report; saveKey?: string }) {
  const items = firstTen(report);
  const [done, setDone] = useState<string[]>([]);
  const key = saveKey ? `archelle-first10-${saveKey}` : null;

  useEffect(() => {
    if (!key) return;
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(v)) setDone(v.filter((x) => typeof x === "string"));
    } catch {
      /* nothing saved yet */
    }
  }, [key]);

  if (!items.length) return null;

  function toggle(id: string) {
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (key) {
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* storage full or blocked: the ticks just won't be remembered */
        }
      }
      return next;
    });
  }

  const count = items.filter((i) => done.includes(i.id)).length;

  return (
    <div className="mt-10" data-pdf-keep>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-serif text-[26px] font-medium leading-tight">Your first 10</h3>
        <p className="label-caps tabular-nums text-taupe" aria-live="polite">
          {count} of {items.length}
        </p>
      </div>
      <p className="mt-1 text-[15px] text-taupe">
        Buy these first and every outfit above works. Tick them off as you go.
      </p>
      <ul className="mt-5 grid border-t border-line">
        {items.map((it) => {
          const on = done.includes(it.id);
          return (
            <li key={it.id} className="border-b border-line">
              <label className="flex min-h-[56px] cursor-pointer items-center gap-4 py-3">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(it.id)}
                  className="size-5 shrink-0 accent-espresso"
                />
                <span className="size-7 shrink-0 rounded-full border border-espresso/10" style={swatchStyle(it.colour.hex)} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className={`block text-[16px] ${on ? "text-taupe line-through decoration-gold" : ""}`}>
                    {it.colour.name} {it.item}
                  </span>
                  <span className="block text-[14px] text-taupe">{it.why}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
