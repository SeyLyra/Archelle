import type { Metadata } from "next";

/**
 * One page's title, description, address and share preview. Next.js doesn't merge share-preview
 * settings from the layout, so every public page builds them here in full.
 */
export function pageMeta({
  title,
  description,
  path,
  image = { url: "/og/home.jpg", alt: "Archelle beauty archetype cards" },
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  /** true: use the title as it is, without "· Archelle" added. */
  absoluteTitle?: boolean;
}): Metadata {
  const full = absoluteTitle ? title : `${title} · Archelle`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Archelle",
      locale: "en_US",
      url: path,
      title: full,
      description,
      images: [{ url: image.url, width: 1200, height: 630, alt: image.alt }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}
