import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "./globals.css";
import { PreviewCode } from "@/components/PreviewCode";
import { SiteConfigProvider } from "@/components/SiteConfig";
import { getSiteConfig } from "@/lib/site-config-server";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Archelle · Discover your beauty archetype", template: "%s · Archelle" },
  applicationName: "Archelle",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const config = await getSiteConfig();
  return (
    <html lang="en">
      <body className="bg-ivory text-espresso">
        <PreviewCode />
        <SiteConfigProvider value={config}>{children}</SiteConfigProvider>
      </body>
    </html>
  );
}
