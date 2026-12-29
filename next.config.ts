import type { NextConfig } from "next";

const config: NextConfig = {
  // The parent folder has other projects, so pin the root to this one.
  turbopack: { root: __dirname },
  serverExternalPackages: ["pg"],
};

export default config;
