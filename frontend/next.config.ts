import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hides the floating Next.js dev indicator (bottom-left "N" menu) during local development.
  devIndicators: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.alokjiparivar.com", pathname: "/api/v1/media/**" },
      { protocol: "https", hostname: "alokjiparivar.com", pathname: "/api/v1/media/**" },
      { protocol: "https", hostname: "astroalok.s3.ap-south-1.amazonaws.com", pathname: "/products/**" },
      { protocol: "https", hostname: "*.s3.ap-south-1.amazonaws.com", pathname: "/products/**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
