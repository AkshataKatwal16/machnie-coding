/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict mode double-mounts effects in dev, which would run every preview twice.
  reactStrictMode: false,
  experimental: {
    // On Vercel the API routes fill the empty database from the committed progress file once,
    // so make sure that file is deployed with them.
    outputFileTracingIncludes: {
      '/api/**/*': ['./data/user-data.json'],
    },
  },
};
export default nextConfig;
