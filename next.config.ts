import type { NextConfig } from "next";

const apiUrl = (process.env.API_URL || "http://localhost:5000").replace(/\/+$/, "");
const firebaseProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // First-party /api/* proxy for Express httpOnly JWT cookies (PRD D5) and /__/auth/* proxy
  // so Firebase signInWithRedirect works in browsers that partition third-party storage.
  async rewrites() {
    const rules = [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
    if (firebaseProjectId) {
      rules.push(
        {
          source: "/__/auth/:path*",
          destination: `https://${firebaseProjectId}.firebaseapp.com/__/auth/:path*`,
        },
        {
          source: "/__/firebase/:path*",
          destination: `https://${firebaseProjectId}.firebaseapp.com/__/firebase/:path*`,
        },
      );
    }
    return rules;
  },
};

export default nextConfig;
