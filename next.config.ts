import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the repo sits inside another one; without this the wrong root is used
  turbopack: { root: __dirname },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'mohosin5003.binarybards.online',
      },
      {
        protocol: 'http',
        hostname: '10.10.26.173',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
};

export default nextConfig;
