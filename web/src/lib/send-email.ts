import "server-only";

/** Sends one email through Resend (https://resend.com). Needs RESEND_API_KEY and EMAIL_FROM in the hosting settings. */
export async function sendEmail(to: string, subject: string, html: string, text: string): Promise<"sent" | "not_configured" | "failed"> {
  if (process.env.ARCHELLE_FAKE_SERVICES === "1" && process.env.NODE_ENV !== "production") {
    console.log(`[fake email] to ${to}: ${subject}\n${text}`);
    return "sent";
  }
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key || !from) return "not_configured";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
    });
    if (!r.ok) {
      console.error("Email failed", r.status, (await r.text()).slice(0, 300));
      return "failed";
    }
    return "sent";
  } catch (e) {
    console.error("Email failed", e);
    return "failed";
  }
}

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
