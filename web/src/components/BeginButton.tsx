import Link from "next/link";

/** The one primary action on the landing page. Same label everywhere. */
export function BeginButton({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-3 sm:items-start ${className}`}>
      <Link
        href="/quiz"
        className="flex min-h-[52px] w-full items-center justify-center rounded-card bg-gold px-8 text-[16px] font-medium tracking-[0.02em] text-espresso shadow-soft transition-[background-color,transform] duration-150 ease-out hover:bg-gold/90 active:scale-[0.98] sm:w-auto sm:min-w-[240px]"
      >
        Begin the quiz
      </Link>
      <p className="text-[14px] text-taupe">2 minutes · free</p>
    </div>
  );
}
