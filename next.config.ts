import type { NextConfig } from "next";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  turbopack: {},
  async rewrites() {
    return [
      {
        source: '/spin',
        destination: 'https://spin-the-wheel-henna-gamma.vercel.app/spin',
      },
      {
        source: '/spin/:path*',
        destination: 'https://spin-the-wheel-henna-gamma.vercel.app/spin/:path*',
      },
    ];
  },
};

export default withPWA(nextConfig);
