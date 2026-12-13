/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.PICKUPKING_PREVIEW_DIR ? { distDir: process.env.PICKUPKING_PREVIEW_DIR } : {}),
  async rewrites() {
    if (process.env.POER_LOCAL_MODEL !== '1' || process.env.PUBLIC_OBJECT_SEARCH_PATHS?.trim()) {
      return [];
    }

    return {
      beforeFiles: [{
        source: '/configurator/model',
        destination: '/local-models/537eac0046a096c63f63ccae17ad912122a5e5166ac3d23813807aeed1cceb5c.glb',
      }],
    };
  },
  allowedDevOrigins: [
    '*.replit.dev',
    '*.janeway.replit.dev',
    '*.replit.app',
    '*.repl.co',
    process.env.REPLIT_DEV_DOMAIN,
    ...(process.env.REPLIT_DOMAINS ?? '').split(','),
  ].filter(Boolean),
  experimental: {
    cpus: 2,
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
};

export default nextConfig;
