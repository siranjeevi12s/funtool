export default {
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: Object.entries({
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'SAMEORIGIN',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
          'Permissions-Policy': 'microphone=(), geolocation=()',
        }).map(([key, value]) => ({ key, value })),
      },
    ]
  },
}
