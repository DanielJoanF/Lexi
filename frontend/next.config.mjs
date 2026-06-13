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

  // Konfigurasi webpack untuk pdfjs-dist
  // Canvas module tidak tersedia di browser, arahkan ke false
  webpack: (config) => {
    config.resolve.alias.canvas = false
    config.resolve.alias.encoding = false
    return config
  },
}

export default nextConfig