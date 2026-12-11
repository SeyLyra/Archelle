// Optional invite-only lock for the paid features until payment exists.
// Set PREVIEW_CODE on Vercel; testers open the site once with ?preview=<code>.

export const PREVIEW_HEADER = "x-archelle-preview";
const KEY = "archelle-preview";

/** Server: true when no code is set, or the request carries the right one. */
export function previewAllowed(request: Request): boolean {
  const code = process.env.PREVIEW_CODE;
  if (!code) return true;
  return request.headers.get(PREVIEW_HEADER) === code;
}

/** Browser: remembers ?preview=<code> from the address bar. */
export function rememberPreviewCode() {
  try {
    const code = new URLSearchParams(window.location.search).get("preview");
    if (code) localStorage.setItem(KEY, code.slice(0, 100));
  } catch {
    /* storage off */
  }
}

/** Browser: headers to send with API calls. */
export function previewHeaders(): Record<string, string> {
  try {
    const code = localStorage.getItem(KEY);
    return code ? { [PREVIEW_HEADER]: code } : {};
  } catch {
    return {};
  }
}
