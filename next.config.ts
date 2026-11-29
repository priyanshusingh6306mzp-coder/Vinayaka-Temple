import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/pooja-request",
        destination: "/",
        permanent: true,
      },
      {
        source: "/pooja",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
