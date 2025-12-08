import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // Tối ưu build performance
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Tăng memory limit cho build
  experimental: {
    // Optimize build performance
    optimizePackageImports: ["lucide-react", "react-icons", "@radix-ui/react-select"],
  },
  // Turbopack config (Next.js 16 uses Turbopack by default)
  // Empty config to use default Turbopack behavior
  turbopack: {},
  images: {
    // vì mình serve uploads cùng origin qua Nginx (http://13.213.48.10)
    // nên KHÔNG cần remotePatterns nếu dùng đường dẫn tương đối (/uploads/...)
    // Nếu bạn vẫn dùng full URL 13.213.48.10 thì dùng remotePatterns:
    remotePatterns: [
      {
        protocol: "http",
        hostname: "13.213.48.10",
        port: "",          // để trống = port 80
        pathname: "/uploads/**",
      },
      // nếu thật sự còn chỗ nào dùng :8888
      {
        protocol: "http",
        hostname: "13.213.48.10",
        port: "8888",
        pathname: "/uploads/**",
      },
      // Image Server - 13.213.48.10:7777
      {
        protocol: "http",
        hostname: "13.213.48.10",
        port: "7777",
        pathname: "/uploads/**",
      },
      // Image Server - localhost:3001 (for local development)
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/uploads/**",
      },
      // Allow 127.0.0.1 for localhost
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "3001",
        pathname: "/uploads/**",
      },
    ],
    // Allow unoptimized images to bypass private IP check
    // Set to true if you don't have a domain for Image Server
    unoptimized: true, // Set to false if you have a domain for Image Server
  },
};

export default nextConfig;
