import Image from "next/image";
import { existsSync } from "node:fs";
import path from "node:path";

type Props = {
  /** Path inside /public, e.g. "/images/hero.jpg" */
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes: string;
};

/**
 * Editorial beauty photo. If the file has not been added to /public yet,
 * a quiet cream frame is shown instead of a broken image.
 */
export function EditorialPhoto({ src, alt, className = "", priority, sizes }: Props) {
  const exists = existsSync(path.join(process.cwd(), "public", src));

  if (!exists) {
    return (
      <div
        className={`flex items-end bg-cream ${className}`}
        role="img"
        aria-label="Editorial photo coming soon"
      >
        <p className="label-caps p-6 text-espresso/60">Photo · {src}</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-cream ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover object-[50%_30%]"
      />
    </div>
  );
}
