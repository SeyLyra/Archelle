"use client";

import { createContext, useContext } from "react";
import { defaultConfig, type SiteConfig } from "@/lib/site-config";

const Ctx = createContext<SiteConfig | null>(null);

/** Hands the live settings (loaded once on the server) to every page. */
export function SiteConfigProvider({ value, children }: { value: SiteConfig; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteConfig(): SiteConfig {
  return useContext(Ctx) ?? defaultConfig();
}
