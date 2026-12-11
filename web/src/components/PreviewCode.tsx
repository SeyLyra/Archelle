"use client";

import { useEffect } from "react";
import { rememberPreviewCode } from "@/lib/preview";

/** Picks up ?preview=<code> on any page. Renders nothing. */
export function PreviewCode() {
  useEffect(() => rememberPreviewCode(), []);
  return null;
}
