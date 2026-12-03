import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The development badge sits bottom-left, on top of the account button in the side rail.
  devIndicators: false,
};

export default nextConfig;
