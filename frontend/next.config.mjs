// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  
  // Konfigurasi tambahan
  images: {
    domains: [],
  },
  
  // Environment variables yang bisa diakses client
  env: {
    NEXT_PUBLIC_APP_NAME: 'lexi',
  },
}

export default nextConfig