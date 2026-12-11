import Link from "next/link";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`font-serif text-[22px] font-semibold tracking-[0.01em] text-espresso ${className}`}
    >
      Beauty Archetype
    </Link>
  );
}
