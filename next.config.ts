import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    serverExternalPackages: ["@prisma/client", "prisma"],
    turbopack: {
      resolveAlias: {
        '@prisma/client/runtime/library': '@prisma/client/runtime/client',
      },
    },
    images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'fdpktx9d09.ufs.sh', // Replace with your external image domain
        port: '',
        pathname: '/**', // Allows all paths under this domain
      },
    ],
  },
};

export default nextConfig;
