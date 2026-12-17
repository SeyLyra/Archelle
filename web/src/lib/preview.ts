// Invite-only lock for everything that costs money (AI and emails) until payment exists.
// Set PREVIEW_CODE on the server; testers open the site once with ?preview=<code>.
// On the live site it is locked even when PREVIEW_CODE is empty, unless OPEN_TO_PUBLIC=1:
// only set that once payment guards the AI, or anyone could spend your OpenRouter credit.

export const PREVIEW_HEADER = "x-archelle-preview";
export const PREVIEW_KEY = "archelle-preview";
const KEY = PREVIEW_KEY;

/** Server: true when the request carries the right code, or the site is deliberately open. */
export function previewAllowed(request: Request): boolean {
  const code = process.env.PREVIEW_CODE?.trim();
  if (!code) return process.env.NODE_ENV !== "production" || process.env.OPEN_TO_PUBLIC === "1";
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
