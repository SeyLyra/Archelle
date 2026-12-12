import { db, hasDb } from "@/lib/db";

/** A shop link from the shade list: counts the click, then sends her to the shop. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const home = new URL("/", request.url);
  if (!hasDb || !/^[\w-]{1,40}$/.test(id)) return Response.redirect(home, 302);
  try {
    const link = await db().affiliateLink.update({ where: { id, active: true }, data: { clicks: { increment: 1 } }, select: { url: true } });
    if (!/^https:\/\//.test(link.url)) return Response.redirect(home, 302);
    return new Response(null, { status: 302, headers: { Location: link.url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  } catch {
    return Response.redirect(home, 302);
  }
}
