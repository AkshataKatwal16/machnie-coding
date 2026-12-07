// GITHUB_PAGES=true builds a static site for GitHub Pages (see .github/workflows/deploy.yml).
// There is no server there, so progress is saved in the browser (src/lib/api.js), starting from
// data/user-data.json (copied to public/seed.json by the workflow).
const isPages = process.env.GITHUB_PAGES === 'true';
const basePath = isPages ? process.env.PAGES_BASE_PATH ?? '/machnie-coding' : '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict mode double-mounts effects in dev, which would run every preview twice.
  reactStrictMode: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC: isPages ? '1' : '',
  },
  ...(isPages && {
    output: 'export',
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};
export default nextConfig;
