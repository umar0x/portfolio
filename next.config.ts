import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site — deploy the `out/` directory anywhere.
  output: "export",

  devIndicators: false,

  images: {
    unoptimized: true,
    qualities: [75, 100],
  },

  // Tree-shake the icon barrel so only the handful of icons we use ships.
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },

  skipTrailingSlashRedirect: true,
};

export default nextConfig;
