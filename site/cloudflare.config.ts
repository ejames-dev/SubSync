import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "subsync",
    compatibilityDate: "2026-11-28",
    workersDev: true,
    observability: {
      enabled: true,
    },
  },
});
