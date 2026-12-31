import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: path.resolve(".") },
  images: {
    formats: ["image/webp"],
    deviceSizes: [420, 640, 828, 1080, 1440, 1920],
    qualities: [75, 82],
  },
};

export default config;