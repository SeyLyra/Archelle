import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/pricing", label: "Prices & sale" },
  { href: "/admin/discounts", label: "Discount codes" },
  { href: "/admin/links", label: "Shop links" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <p className="font-serif text-[22px] font-medium">Archelle admin</p>
          <nav aria-label="Admin" className="flex flex-wrap gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-chip px-3 py-2 text-[15px] hover:bg-cream">
                {n.label}
              </Link>
            ))}
          </nav>
          <form action={logout} className="ml-auto">
            <button type="submit" className="px-2 py-2 text-[14px] text-taupe underline-offset-4 hover:underline">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-[960px] px-5 py-8 sm:py-10">{children}</main>
    </>
  );
}
