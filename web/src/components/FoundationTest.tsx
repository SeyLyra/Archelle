/** Three steps to test foundation on the jaw, tuned to her undertone. */
const COMPARE: Record<string, string> = {
  Warm: "Stripe a warm shade (yellow-peach, often marked W or Y) beside a golden-olive one (yellow with a soft hint of green, often marked O or olive).",
  Neutral: "Stripe a neutral shade (often marked N) beside a golden-olive one (yellow with a soft hint of green, often marked O or olive).",
  Olive: "Stripe a golden-olive shade (often marked O or olive) beside a warm one (yellow-peach, often marked W or Y).",
  Cool: "Stripe a pink shade (often marked C or P) beside a neutral one (often marked N).",
};

export function FoundationTest({ undertone }: { undertone: string }) {
  const steps = [
    {
      title: "Test in daylight, on your jaw.",
      body: "Stripe each shade along your jawline, from cheek down to neck (not on your hand), and look by a window. Shop lights are warm and bright and hide a wrong shade.",
    },
    {
      title: "Wait 10 minutes.",
      body: "Many foundations turn darker or more orange as they dry (oxidise). Judge the colour after 10 minutes, not straight away.",
    },
    {
      title: "Compare two undertones side by side.",
      body: `${COMPARE[undertone] ?? COMPARE.Warm} The right one disappears into your jaw and neck. Too yellow looks like a mask, too orange looks muddy, too pink looks grey.`,
    },
  ];
  return (
    <div className="mt-8 rounded-card border border-line p-6" data-pdf-keep>
      <h3 className="label-caps text-espresso">Find your foundation in 3 steps</h3>
      <p className="mt-2 text-[15px] text-taupe">
        Skin that leans golden or olive, as many Asian skin tones do, can easily end up with a foundation that is too yellow
        or too orange. This test catches it before you buy.
      </p>
      <ol className="mt-4 grid gap-3 text-[16px]">
        {steps.map((s, i) => (
          <li key={s.title} className="grid grid-cols-[28px_1fr]">
            <span className="font-serif text-[18px] leading-[1.4] text-gold-deep" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong className="font-medium">{s.title}</strong> {s.body}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
