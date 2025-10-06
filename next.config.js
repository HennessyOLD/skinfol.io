const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const nextConfig = {
  trailingSlash: false,
  skipTrailingSlashRedirect: true,

  // Теперь только твой домен, чтобы все картинки шли через Cloudflare
  images: {
    domains: ['skinfol.io'],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 640, 768, 1024, 1280],
    imageSizes: [16, 32, 48, 64, 96, 128],
  },

  basePath: '',

  // ⚡️ Включаем оптимизацию CSS (Critters встроит critical CSS в <head>)
  experimental: {
    optimizeCss: true,
  },

  async headers() {
    return [
      {
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/public/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Кэширование прокси-картинок на год
        source: '/api/image-proxy',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
}

module.exports = withBundleAnalyzer(nextConfig)
