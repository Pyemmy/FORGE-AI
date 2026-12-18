import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      // The first address forwards to the short one, keeping the path, so links
      // already shared still open.
      {
        source: "/:path*",
        has: [{ type: "host", value: "forge-ai-ebon-six.vercel.app" }],
        destination: "https://useforgeai.vercel.app/:path*",
        permanent: false,
      },
      // The main address opens the landing page. The freelancer dashboard lives
      // at /projects behind the team passcode.
      { source: "/", destination: "/demo", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
