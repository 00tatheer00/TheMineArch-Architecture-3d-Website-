import type { NextConfig } from 'next';

// Photos uploaded in the admin panel are served from Supabase Storage.
const supabase = (() => {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
    return { host: u.hostname, protocol: u.protocol.replace(':', '') as 'http' | 'https', port: u.port };
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [72, 75],
    // Only for local testing against a Supabase running on this machine.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production' && supabase?.host === 'localhost',
    deviceSizes: [640, 828, 1080, 1440, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' },
      // A self-hosted or local Supabase (custom domain / localhost) works too.
      ...(supabase && !supabase.host.endsWith('.supabase.co')
        ? [{ protocol: supabase.protocol, hostname: supabase.host, port: supabase.port, pathname: '/storage/v1/object/public/**' }]
        : []),
    ],
  },
  experimental: { optimizePackageImports: ['gsap'] },
};

export default nextConfig;
