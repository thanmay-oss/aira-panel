import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The analyzer uses a server-side BFF route at /api/analyze. Standalone output
  // keeps that route available while producing a compact EC2 runtime bundle.
  output: "standalone",
};

export default nextConfig;
