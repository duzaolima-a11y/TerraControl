import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.18.3",
    "192.168.18.3:3000",
    "http://192.168.18.3:3000",
  ],
};

export default nextConfig;