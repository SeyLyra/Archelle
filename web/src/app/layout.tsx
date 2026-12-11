import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "./globals.css";
import { PreviewCode } from "@/components/PreviewCode";

export const metadata: Metadata = {
  title: "Archelle · Discover your beauty archetype",
  description:
    "12 archetypes. 10 questions. The look you were born for. A two-minute quiz, free.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-ivory text-espresso">
        <PreviewCode />
        {children}
      </body>
    </html>
  );
}
