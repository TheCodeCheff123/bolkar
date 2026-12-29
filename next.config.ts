import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const config: NextConfig = {
  // The parent folder has other projects, so pin the root to this one.
  turbopack: { root: __dirname },
};

export default config;

// Gives `npm run dev` a local copy of the D1 database.
if (process.env.NODE_ENV === "development") void initOpenNextCloudflareForDev();
