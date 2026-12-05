import type { NextConfig } from "next";

/**
 * Static HTML export → `out/` folder for Netlify drop / GitHub Pages / any static host.
 * Note: App Router API routes are not available in this mode; analysis runs in the browser.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
