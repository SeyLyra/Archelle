"use client";

import { useEffect, useState } from "react";
import { PREVIEW_KEY as KEY } from "./preview";

/** Browser: hook, true for testers who opened the site with ?preview=<code> (after the first render). */
export function usePreviewTester(): boolean {
  const [tester, setTester] = useState(false);
  useEffect(() => {
    try {
      setTester(Boolean(localStorage.getItem(KEY)));
    } catch {
      /* storage off */
    }
  }, []);
  return tester;
}
