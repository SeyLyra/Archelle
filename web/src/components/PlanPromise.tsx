/** Why the report is worth it, and the free remake, shown under the plan cards. */
export function PlanPromise({ className = "" }: { className?: string }) {
  const points = [
    {
      title: "One payment, yours to keep.",
      body: "Your exact shades with their colour codes, and a quick card to take to the shop, so you stop buying foundation and lipstick that don't suit you.",
    },
    {
      title: "Free remake.",
      body: "If your first photos were too dark or blurry, make your report again once with new photos, at no cost.",
    },
  ];
  return (
    <ul className={`grid gap-3 text-[15px] sm:grid-cols-2 ${className}`}>
      {points.map((p) => (
        <li key={p.title} className="flex gap-3 rounded-card border border-line bg-ivory p-4">
          <span className="mt-[9px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
          <span>
            <strong className="font-medium">{p.title}</strong> {p.body}
          </span>
        </li>
      ))}
    </ul>
  );
}
