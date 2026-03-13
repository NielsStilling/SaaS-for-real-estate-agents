import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.dataforsyningen.dk" },
    ],
  },
};

export default nextConfig;
