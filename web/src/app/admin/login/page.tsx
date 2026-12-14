import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { Notice, field, labelCls, primaryBtn } from "@/components/admin/ui";
import { adminPassword, isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const ready = adminPassword() !== null;
  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col justify-center px-6 py-16">
      <p className="label-caps text-gold-deep">Archelle</p>
      <h1 className="mt-2 font-serif text-[36px] font-medium leading-tight">Admin</h1>
      <div className="mt-8">
        {!ready ? (
          <Notice kind="error">
            Admin is switched off. Set ADMIN_PASSWORD (at least 12 characters) in your host&apos;s settings, then redeploy.
          </Notice>
        ) : (
          <form action={login}>
            {error === "locked" ? (
              <Notice kind="error">Too many wrong passwords. Sign-in is paused for 15 minutes to keep your admin safe.</Notice>
            ) : (
              error && <Notice kind="error">That password didn&apos;t match. Please try again.</Notice>
            )}
            <label htmlFor="password" className={labelCls}>
              Password
            </label>
            <input id="password" name="password" type="password" required autoComplete="current-password" autoFocus className={field} />
            <button type="submit" className={`${primaryBtn} mt-5 w-full`}>
              Sign in
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
