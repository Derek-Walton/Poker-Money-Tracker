import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath: '/Poker-Money-Tracker',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
