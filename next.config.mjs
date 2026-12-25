/** @type {import('next').NextConfig} */
const isProduction = Boolean(process.env.NEXT_PUBLIC_BASE_PATH);

const nextConfig = {
  images: {
    unoptimized: true,
  },

  basePath: isProduction ? "/portfolio" : "",
  assetPrefix: isProduction ? "/portfolio/" : "",

  output: "export",
};

export default nextConfig;
