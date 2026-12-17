import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gunakan standalone untuk container Docker, dan mode native Next.js saat build di Vercel
  output: process.env.VERCEL ? undefined : "standalone",
};

export default nextConfig;
