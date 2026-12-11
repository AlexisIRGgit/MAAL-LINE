/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // An open tab keeps static pages for 5 minutes by default, which hides homepage updates
    staleTimes: { dynamic: 30, static: 30 },
  },
  // MAAL LINE is closed until its first clothing drop; El Mercadito is the main store meanwhile.
  // Temporary (307) so the MAAL pages can come back later. Account, checkout, help and admin stay.
  async redirects() {
    return ['/', '/coleccion/:path*', '/categoria/:path*', '/producto/:path*', '/drop', '/about'].map((source) => ({
      source,
      destination: '/elmercadito',
      permanent: false,
    }))
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        // Product images uploaded from the admin (Vercel Blob)
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
    ],
  },
}

module.exports = nextConfig
