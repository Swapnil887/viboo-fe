import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  experimental: {
    agentUpgrade: "security",
  },

   images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "viboo-media-storage.s3.ap-south-1.amazonaws.com",
      },
       {
        protocol: "https",
        hostname: "your-cdn.com",
      },

      // https://your-cdn.com
    ],
  },
};

export default nextConfig;
