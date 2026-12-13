import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "**.run.app",
    "**.googleusercontent.com",
  ],
  experimental: {
    reactDebugChannel: false,
  },
};

export default nextConfig;
