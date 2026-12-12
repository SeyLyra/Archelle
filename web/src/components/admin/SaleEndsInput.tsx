"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
const toLocal = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** A date and time in your own time zone; sends the exact moment to the server. */
export function SaleEndsInput({ initial, className }: { initial: number | null; className: string }) {
  const [local, setLocal] = useState("");
  useEffect(() => setLocal(initial ? toLocal(initial) : ""), [initial]);
  const iso = local ? new Date(local).toISOString() : "";
  const zone = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
  return (
    <>
      <input id="sale-ends" type="datetime-local" value={local} onChange={(e) => setLocal(e.target.value)} className={className} />
      <input type="hidden" name="endsAt" value={iso} />
      {zone && <p className="mt-1 text-[13px] text-taupe">In your time zone ({zone}).</p>}
    </>
  );
}

/** Shows a stored moment in the viewer's own time zone. */
export function LocalTime({ ms }: { ms: number }) {
  const [s, setS] = useState("");
  useEffect(() => setS(new Date(ms).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })), [ms]);
  return <>{s || new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC"}</>;
}
