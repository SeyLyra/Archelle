import type { Swatch } from "@/lib/report-library";

/** A face to drape: her own photo (a square face crop), or a card illustration cropped to the face. */
export type DrapeFace = { src: string; kind: "photo" | "art" };

/** A face with a colour draped across the shoulders, like the fabrics in a colour-analysis session. */
export function DrapePortrait({ hex, face, className = "" }: { hex: string; face: DrapeFace; className?: string }) {
  const crop =
    face.kind === "art"
      ? { backgroundSize: "266.7% auto", backgroundPosition: "50% 22%" }
      : { backgroundSize: "cover", backgroundPosition: "50% 40%" };
  return (
    <div className={`relative aspect-square overflow-hidden rounded-chip bg-cream ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
        <path
          d="M0 100V80C0 66 15 58 33 56c6 7 11 10 17 10s11-3 17-10c18 2 33 10 33 24v20z"
          fill={hex}
          stroke="rgba(43,36,32,0.12)"
          strokeWidth="0.6"
        />
        <path d="M33 56c6 7 11 10 17 10s11-3 17-10" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="0.8" />
      </svg>
      <div
        className="absolute top-[8%] left-1/2 aspect-square w-[54%] -translate-x-1/2 rounded-full bg-ivory shadow-soft ring-2 ring-ivory"
        style={{ backgroundImage: `url(${face.src})`, ...crop }}
        aria-hidden="true"
      />
    </div>
  );
}

function DrapeTile({ swatch, face, good }: { swatch: Swatch; face: DrapeFace; good: boolean }) {
  return (
    <li>
      <DrapePortrait hex={swatch.hex} face={face} />
      <p className="mt-2 flex items-baseline justify-between gap-2 text-[14px] leading-snug">
        <span>{swatch.name}</span>
        <span className={`shrink-0 text-[13px] ${good ? "font-medium" : "text-taupe"}`} aria-hidden="true">
          {good ? "✓" : "✗"}
        </span>
      </p>
    </li>
  );
}

export function ColourDrape({ best, avoid, face, own }: { best: Swatch[]; avoid: Swatch[]; face: DrapeFace | null; own: boolean }) {
  if (!face) {
    return (
      <div className="mt-8 grid gap-6">
        {(
          [
            ["These light you up", best],
            ["These dim you", avoid],
          ] as const
        ).map(([label, list]) => (
          <div key={label}>
            <h3 className="label-caps text-gold-deep">{label}</h3>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
              {list.map((s) => (
                <li key={s.name} className="flex items-center gap-2 text-[15px]">
                  <span className="size-8 rounded-full border border-espresso/10" style={{ backgroundColor: s.hex }} aria-hidden="true" />
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-10">
      <div>
        <h3 className="label-caps text-gold-deep">These light you up</h3>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {best.map((s) => (
            <DrapeTile key={s.name} swatch={s} face={face} good />
          ))}
        </ul>
      </div>
      <div>
        <h3 className="label-caps text-espresso">These dim you</h3>
        <ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4">
          {avoid.map((s) => (
            <DrapeTile key={s.name} swatch={s} face={face} good={false} />
          ))}
        </ul>
      </div>
      <p className="text-[16px]">
        {own
          ? "Look at the two rows side by side. In your colours, your skin looks clearer and your eyes brighter. In the others, shadows and redness show up more."
          : "In a personal report, this is your own photo. In your colours, skin looks clearer and eyes brighter; in the others, shadows and redness show up more."}
      </p>
    </div>
  );
}
