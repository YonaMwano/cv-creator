import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  // Critical for Vercel: do not bundle these native packages
  serverExternalPackages: [
    "@sparticuz/chromium",
    "puppeteer-core",
    "pdf-parse",
  ],
};

export default nextConfig;
