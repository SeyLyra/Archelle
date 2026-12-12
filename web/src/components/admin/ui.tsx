// Small shared pieces for the admin pages.

export const field = "w-full rounded-card border border-line bg-ivory px-3 py-2.5 text-[16px] focus:border-espresso";
export const labelCls = "mb-1 block text-[14px] font-medium";
export const primaryBtn =
  "min-h-[44px] rounded-card bg-espresso px-5 text-[15px] font-medium text-ivory transition-colors hover:bg-espresso/90";
export const quietBtn =
  "min-h-[44px] rounded-card border border-espresso/25 px-5 text-[15px] text-espresso transition-colors hover:border-espresso";

export function Notice({ kind, children }: { kind: "ok" | "error"; children: React.ReactNode }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`mb-6 rounded-card border px-4 py-3 text-[15px] ${kind === "ok" ? "border-gold bg-cream" : "border-[#b4533c] bg-[#fbeee9] text-[#7a2e1e]"}`}
    >
      {children}
    </p>
  );
}

export function Card({ id, title, note, children }: { id?: string; title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-card border border-line bg-cream/60 p-5 sm:p-7">
      <h2 className="font-serif text-[26px] font-medium leading-tight">{title}</h2>
      {note && <p className="mt-1 text-[15px] text-taupe">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function NoDatabase() {
  return (
    <Notice kind="error">
      No database is connected yet, so the site uses the built-in prices and links and nothing here can be saved. Add
      DATABASE_URL in your host&apos;s settings, then redeploy.
    </Notice>
  );
}
