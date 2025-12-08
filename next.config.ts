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
  // Webpack config để tăng tốc build
  webpack: (config, { isServer }) => {
    // Tối ưu cho production build
    if (!isServer) {
      config.optimization = {
        ...config.optimization,
        moduleIds: "deterministic",
        runtimeChunk: "single",
        splitChunks: {
          chunks: "all",
          cacheGroups: {
            default: false,
            vendors: false,
            // Vendor chunk
            vendor: {
              name: "vendor",
              chunks: "all",
              test: /node_modules/,
              priority: 20,
            },
            // Common chunk
            common: {
              name: "common",
              minChunks: 2,
              chunks: "all",
              priority: 10,
              reuseExistingChunk: true,
              enforce: true,
            },
          },
        },
      };
    }
    return config;
  },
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
