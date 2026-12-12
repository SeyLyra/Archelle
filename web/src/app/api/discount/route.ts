import { z } from "zod";
import { codeProblem, describeCode, quoteAll } from "@/lib/discount";
import { findCode } from "@/lib/discount-server";
import { getSiteConfig } from "@/lib/site-config-server";

const Body = z.object({ code: z.string().max(64) });

/** Checks a discount code and returns what each report would cost with it. Changes nothing. */
export async function POST(request: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await request.json());
  } catch {
    return Response.json({ ok: false, problem: "not_found" }, { status: 400 });
  }
  try {
    const [config, code] = await Promise.all([getSiteConfig(), findCode(body.code)]);
    const problem = codeProblem(code);
    if (problem || !code) {
      await new Promise((r) => setTimeout(r, 400)); // slows down guessing
      return Response.json({ ok: false, problem: problem ?? "not_found" });
    }
    const prices = quoteAll(config, code);
    const names = { essential: config.plans.essential.short, signature: config.plans.signature.short };
    return Response.json({ ok: true, code: code.code, description: describeCode(code, names), prices });
  } catch (e) {
    console.error("Discount check failed", e);
    return Response.json({ ok: false, problem: "error" }, { status: 503 });
  }
}
