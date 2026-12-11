"use client";

import { useState } from "react";
import { MY_REPORT_KEY } from "@/lib/my-report";

export function ForgetReport() {
  const [asking, setAsking] = useState(false);
  const link = "inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4";
  if (!asking) {
    return (
      <button type="button" className={link} onClick={() => setAsking(true)}>
        Remove my report and photo from this device
      </button>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1" role="group" aria-label="Confirm removal">
      <p className="text-[15px]">This can&apos;t be undone. Remove it?</p>
      <div className="flex gap-6">
        <button
          type="button"
          className={link}
          onClick={() => {
            localStorage.removeItem(MY_REPORT_KEY);
            window.location.reload();
          }}
        >
          Yes, remove
        </button>
        <button type="button" className={link} onClick={() => setAsking(false)}>
          Keep it
        </button>
      </div>
    </div>
  );
}
