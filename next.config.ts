import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Izinkan akses dev server lewat tunnel Cloudflare (URL quick tunnel berubah-ubah).
  allowedDevOrigins: ["*.trycloudflare.com"],
};

export default nextConfig;
