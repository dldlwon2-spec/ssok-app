import type { NextConfig } from "next";

/**
 * Server deploy (Vercel / Netlify Next runtime) so `GEMINI_API_KEY` stays on the server
 * and `/api/analyze` can use it. For a local static `out/` folder, run:
 *   STATIC_EXPORT=1 npm run build
 */
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport
    ? {
        output: "export" as const,
        images: { unoptimized: true },
        trailingSlash: true,
      }
    : {
        async redirects() {
          return [{ source: "/favorites", destination: "/notebook", permanent: true }];
        },
      }),
};

export default nextConfig;
