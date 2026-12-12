"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
const toLocal = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** A date and time in your own time zone; sends the exact moment to the server as `name`. */
export function DateTimeInput({ id, name, initial, className }: { id: string; name: string; initial: number | null; className: string }) {
  const [local, setLocal] = useState("");
  useEffect(() => setLocal(initial ? toLocal(initial) : ""), [initial]);
  const iso = local ? new Date(local).toISOString() : "";
  return (
    <>
      <input id={id} type="datetime-local" value={local} onChange={(e) => setLocal(e.target.value)} className={className} />
      <input type="hidden" name={name} value={iso} />
    </>
  );
}

export function TimeZoneNote() {
  const [zone, setZone] = useState("");
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  return zone ? <p className="text-[13px] text-taupe">Times are in your time zone ({zone}).</p> : null;
}

/** Shows a stored moment in the viewer's own time zone. */
export function LocalTime({ ms }: { ms: number }) {
  const [s, setS] = useState("");
  useEffect(() => setS(new Date(ms).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })), [ms]);
  return <>{s || new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC"}</>;
}

/** Fills both sale-price boxes with "X% off" the normal prices (rounded to whole dollars). */
export function PercentFill({ prices }: { prices: { inputId: string; price: number }[] }) {
  const [pct, setPct] = useState("");
  const fill = () => {
    const p = Number(pct);
    if (!(p > 0 && p < 100)) return;
    for (const { inputId, price } of prices) {
      const el = document.getElementById(inputId) as HTMLInputElement | null;
      if (el) el.value = String(Math.max(1, Math.round(price * (1 - p / 100))));
    }
  };
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div>
        <label htmlFor="pct-fill" className="mb-1 block text-[14px] font-medium">
          Quick fill: % off
        </label>
        <input
          id="pct-fill"
          type="number"
          inputMode="numeric"
          min={1}
          max={99}
          value={pct}
          onChange={(e) => setPct(e.target.value)}
          className="w-[110px] rounded-card border border-line bg-ivory px-3 py-2.5 text-[16px] focus:border-espresso"
        />
      </div>
      <button
        type="button"
        onClick={fill}
        className="min-h-[44px] rounded-card border border-espresso/25 px-4 text-[15px] text-espresso hover:border-espresso"
      >
        Fill sale prices
      </button>
    </div>
  );
}
