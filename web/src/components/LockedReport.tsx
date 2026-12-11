import Link from "next/link";
import { REPORT_CONTENTS, SAMPLE_REPORT } from "@/lib/report";

/** Locked preview of the paid report on the free result page (DESIGN.md §6.5, item 6). */
export function LockedReport({ archetype }: { archetype: string }) {
  const preview = SAMPLE_REPORT.palette.flatMap((g) => g.colours);

  return (
    <section aria-labelledby="locked-title" className="overflow-hidden rounded-card border border-line bg-cream shadow-soft">
      {/* Blurred glimpse of a report page (decorative) */}
      <div className="relative h-[150px] overflow-hidden border-b border-line bg-ivory" aria-hidden="true">
        <div className="absolute inset-0 px-6 pt-6 blur-[6px]">
          <div className="h-3 w-24 rounded-chip bg-gold/60" />
          <div className="mt-3 h-6 w-48 rounded-chip bg-espresso/70" />
          <div className="mt-5 flex gap-2">
            {preview.slice(0, 8).map((c) => (
              <span key={c.name} className="size-9 rounded-full" style={{ backgroundColor: c.hex }} />
            ))}
          </div>
          <div className="mt-4 h-2.5 w-full rounded-chip bg-espresso/25" />
          <div className="mt-2 h-2.5 w-4/5 rounded-chip bg-espresso/25" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-11 items-center justify-center rounded-full border border-line bg-ivory text-espresso">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
            </svg>
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="label-caps text-espresso">The Archelle Report</p>
          <span className="label-caps rounded-chip border border-gold px-2 py-0.5 text-espresso">Early preview</span>
        </div>
        <h2 id="locked-title" className="mt-3 font-serif text-[30px] font-medium leading-tight">
          Your personal photo analysis
        </h2>
        <p className="mt-2 text-[16px]">
          Your archetype is the start. Upload a selfie and get the details that are yours alone:
        </p>
        <ul className="mt-4 grid gap-2 text-[16px]">
          {REPORT_CONTENTS.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-8">
          <Link
            href={`/report/create?archetype=${archetype}`}
            className="flex min-h-[52px] w-full items-center justify-center rounded-card bg-gold px-8 text-[16px] font-medium text-espresso transition-[background-color,transform] duration-150 ease-out hover:bg-gold/90 active:scale-[0.98] sm:inline-flex sm:w-auto"
          >
            Create my report
          </Link>
          <Link
            href="/report/sample"
            className="inline-flex min-h-[48px] items-center justify-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
          >
            See a sample report
          </Link>
        </div>
      </div>
    </section>
  );
}
