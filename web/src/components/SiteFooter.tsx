import Link from "next/link";
import { Wordmark } from "./Wordmark";

export function SiteFooter() {
  return (
    <footer className="border-t border-line" data-pdf-hide>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-6 py-8 text-[14px] text-taupe sm:flex-row sm:items-center sm:justify-between sm:px-12">
        <Wordmark className="!text-[18px]" />
        <nav aria-label="Legal" className="flex items-center gap-6">
          <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-espresso">
            Privacy
          </Link>
          <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-espresso">
            Terms
          </Link>
          <Link href="/refunds" className="inline-flex min-h-[44px] items-center hover:text-espresso">
            Refunds
          </Link>
          <p>© {new Date().getFullYear()} Archelle</p>
        </nav>
      </div>
    </footer>
  );
}
