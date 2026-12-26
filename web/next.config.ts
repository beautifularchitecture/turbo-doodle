import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain HTML, CSS and JavaScript in `out/`. No server needed.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
