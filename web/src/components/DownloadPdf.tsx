"use client";

import { useState } from "react";

/**
 * Makes a PDF that looks exactly like the report page. It opens a hidden copy of this page at a fixed
 * width; that copy photographs itself section by section (see PdfCapture) and sends back the PDF.
 * Everything happens in this browser: nothing is uploaded.
 */
export function DownloadPdf({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "making" | "error">("idle");

  function download() {
    setState("making");
    const holder = document.createElement("div");
    holder.setAttribute("aria-hidden", "true");
    holder.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;z-index:-1";
    const frame = document.createElement("iframe");
    frame.tabIndex = -1;
    frame.style.cssText = "width:820px;height:1200px;border:0";
    const url = new URL(window.location.href);
    url.searchParams.set("pdf", "1");
    url.hash = "";
    frame.src = url.toString();

    const finish = (ok: boolean) => {
      window.removeEventListener("message", onMessage);
      clearTimeout(timer);
      holder.remove();
      setState(ok ? "idle" : "error");
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.contentWindow) return;
      const data = e.data as { source?: string; blob?: Blob; fileName?: string; error?: boolean };
      if (data?.source !== "archelle-pdf") return;
      if (!data.blob) return finish(false);
      const href = URL.createObjectURL(data.blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = data.fileName ?? "archelle-report.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      finish(true);
    };
    const timer = setTimeout(() => finish(false), 120_000);
    window.addEventListener("message", onMessage);
    holder.appendChild(frame);
    document.body.appendChild(holder);
  }

  return (
    <div className={className} data-pdf-hide>
      <button
        type="button"
        onClick={download}
        disabled={state === "making"}
        className="inline-flex min-h-[48px] items-center gap-2 rounded-card border border-espresso/25 px-5 text-[16px] font-medium text-espresso transition-colors hover:border-espresso disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {state === "making" ? "Making your PDF…" : "Download PDF"}
      </button>
      {state === "making" && <p className="mt-2 text-[14px] text-taupe">This takes a few seconds.</p>}
      {state === "error" && (
        <p role="alert" className="mt-2 text-[15px]">
          The PDF couldn&apos;t be made. Please try again.
        </p>
      )}
    </div>
  );
}
