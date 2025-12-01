import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      fallback: [
        {
          source: '/:path*',
          destination: `http://localhost:8000/:path*`,
        },
      ],
    }
  },
};

export default nextConfig;
