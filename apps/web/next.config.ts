import type { NextConfig } from 'next';
import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';
import { fileURLToPath } from 'node:url';

const withVanillaExtract = createVanillaExtractPlugin({
  unstable_turbopack: { mode: 'auto' },
});

const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    useTypeScriptCli: true,
  },
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  async rewrites() {
    return [
      {
        source: '/api/auth/:path*',
        destination: `${apiOrigin}/api/auth/:path*`,
      },
      {
        source: '/api/contents/:contentId/comments',
        destination: `${apiOrigin}/api/contents/:contentId/comments`,
      },
      {
        source: '/api/comments/:path*',
        destination: `${apiOrigin}/api/comments/:path*`,
      },
    ];
  },
};

export default withVanillaExtract(nextConfig);
