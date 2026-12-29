import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The landing and survey pages never change between deploys, so serve them from static files.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
