import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "*.run.app",
    "**.run.app",
    "**.googleusercontent.com",
  ],
  experimental: {
    // Workaround for the AI Studio preview environment where HMR WebSockets
    // are disabled, which otherwise stalls React 19 dev hydration on debugChannel.
    reactDebugChannel: false,
  },
};

export default nextConfig;
