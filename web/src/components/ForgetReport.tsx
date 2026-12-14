"use client";

import { useState } from "react";
import { clearAiPhotos } from "@/lib/ai-photos";
import { MY_REPORT_KEY, loadMyReport } from "@/lib/my-report";

export function ForgetReport() {
  const [asking, setAsking] = useState(false);
  const link = "inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4";
  if (!asking) {
    return (
      <button type="button" className={link} onClick={() => setAsking(true)}>
        Delete my report and photos
      </button>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1" role="group" aria-label="Confirm removal">
      <p className="text-[15px]">This deletes it from this device and its private link. It can&apos;t be undone. Delete it?</p>
      <div className="flex gap-6">
        <button
          type="button"
          className={link}
          onClick={async () => {
            // Also delete its private link from our server, if it has one.
            const saved = loadMyReport();
            if (saved?.slug && saved.token) {
              await fetch(`/api/reports/${saved.slug}`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: saved.token }),
              }).catch(() => {});
            }
            localStorage.removeItem(MY_REPORT_KEY);
            localStorage.removeItem("archelle-last-analysis");
            localStorage.removeItem("ba-quiz-result");
            await clearAiPhotos();
            window.location.href = "/report/mine";
          }}
        >
          Yes, delete
        </button>
        <button type="button" className={link} onClick={() => setAsking(false)}>
          Keep it
        </button>
      </div>
    </div>
  );
}
