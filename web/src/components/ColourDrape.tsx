import type { FaceShapeKey, Swatch } from "@/lib/report-library";
import { FaceChart } from "@/components/FaceChart";

/** Her own photo framed by each colour, like the fabric drapes in a colour-analysis session. */
function DrapeTile({ swatch, photo, shape }: { swatch: Swatch; photo?: string; shape: FaceShapeKey }) {
  return (
    <li>
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-card" style={{ backgroundColor: swatch.hex }}>
        <div className="aspect-square w-[76%] overflow-hidden rounded-full border-[3px] border-ivory/80 bg-ivory">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- her own photo, kept only in her browser
            <img src={photo} alt="" className="size-full object-cover" />
          ) : (
            <FaceChart shape={shape} label="" className="mx-auto mt-[6%] w-[78%]" />
          )}
        </div>
      </div>
      <p className="mt-2 text-[14px] leading-snug">{swatch.name}</p>
    </li>
  );
}

export function ColourDrape({
  best,
  avoid,
  photo,
  shape,
}: {
  best: Swatch[];
  avoid: Swatch[];
  photo?: string;
  shape: FaceShapeKey;
}) {
  return (
    <div className="mt-8 grid gap-10">
      <div>
        <h3 className="label-caps text-gold-deep">These light you up</h3>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {best.map((s) => (
            <DrapeTile key={s.name} swatch={s} photo={photo} shape={shape} />
          ))}
        </ul>
      </div>
      <div>
        <h3 className="label-caps text-espresso">These dim you</h3>
        <ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4">
          {avoid.map((s) => (
            <DrapeTile key={s.name} swatch={s} photo={photo} shape={shape} />
          ))}
        </ul>
      </div>
      <p className="text-[16px]">
        {photo
          ? "Look at the two rows side by side. In your colours, your skin looks clearer and your eyes brighter. In the others, shadows and redness show up more."
          : "In a personal report, this is your own photo. In your colours, skin looks clearer and eyes brighter; in the others, shadows and redness show up more."}
      </p>
    </div>
  );
}
