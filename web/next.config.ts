import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A self-contained server in .next/standalone, for the Docker image. Vercel ignores it.
  output: "standalone",
  // pdfkit loads its built-in fonts by file name at run time, so the file tracer
  // can't see them. Copy them in so PDFs work in the Docker image too.
  outputFileTracingIncludes: {
    "/**": ["./node_modules/pdfkit/js/standard-fonts/**", "./node_modules/pdfkit/js/data/**"],
  },
};

export default nextConfig;
