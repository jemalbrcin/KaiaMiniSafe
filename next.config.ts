import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [
      'lh3.googleusercontent.com',  // For Google profile images
      'www.gravatar.com'           // For Gravatar fallback images
    ],
  },
};

export default nextConfig;
