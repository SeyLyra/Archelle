import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { Notice, field, labelCls, primaryBtn } from "@/components/admin/ui";
import { adminLogin, adminSetupProblem, isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const login_ = adminLogin();
  const problem = adminSetupProblem();
  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col justify-center px-6 py-16">
      <p className="label-caps text-gold-deep">Archelle</p>
      <h1 className="mt-2 font-serif text-[36px] font-medium leading-tight">Admin</h1>
      <div className="mt-8">
        {!login_ ? (
          <Notice kind="error">Admin is switched off. {problem} in your host&apos;s settings, then redeploy.</Notice>
        ) : (
          <form action={login}>
            {error === "locked" ? (
              <Notice kind="error">Too many wrong tries from this device. Sign-in is paused here for 15 minutes.</Notice>
            ) : (
              error && <Notice kind="error">Those details didn&apos;t match. Please check them and try again.</Notice>
            )}
            <div className="grid gap-4">
              <div>
                <label htmlFor="email" className={labelCls}>Email</label>
                <input id="email" name="email" type="email" inputMode="email" required autoComplete="username" autoFocus className={field} />
              </div>
              <div>
                <label htmlFor="password" className={labelCls}>Password</label>
                <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
              </div>
              {login_.totp && (
                <div>
                  <label htmlFor="code" className={labelCls}>6-digit code from your authenticator app</label>
                  <input
                    id="code"
                    name="code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9 ]{6,7}"
                    maxLength={7}
                    required
                    autoComplete="one-time-code"
                    className={`${field} tracking-[0.3em]`}
                  />
                </div>
              )}
            </div>
            <button type="submit" className={`${primaryBtn} mt-5 w-full`}>
              Sign in
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
