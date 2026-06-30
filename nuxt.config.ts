import { defineNuxtConfig } from "nuxt/config";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "./src/utils/loadEnvFile";

loadEnvFile();

const rootDir = dirname(fileURLToPath(import.meta.url));
/** Stub for Nuxt manifest composable — avoids Vite #app-manifest pre-transform errors in dev */
const appManifestStub = join(rootDir, "node_modules/mocked-exports/lib/empty.mjs");

export default defineNuxtConfig({
  srcDir: "src/",
  alias: {
    "#app-manifest": appManifestStub,
  },
  ssr: true,
  routeRules: {
    "/**": { ssr: false },
  },
  compatibilityDate: "2024-11-01",
  devtools: { enabled: false },
  experimental: {
    /** SPA mode — avoids Vite #app-manifest pre-transform noise in dev */
    appManifest: false,
  },
  modules: ["@pinia/nuxt", "@vite-pwa/nuxt"],
  css: ["~/style.css"],
  devServer: {
    port: 4000,
  },
  runtimeConfig: {
    walletApiBase: process.env.WALLET_API_BASE_URL || "",
    public: {
      useMock: process.env.NUXT_PUBLIC_USE_MOCK !== "false",
      /** Exposed for client-side debugging / tooling only */
      walletApiConfigured: Boolean(process.env.WALLET_API_BASE_URL),
    },
  },
  pwa: {
    registerType: "autoUpdate",
    workbox: {
      globPatterns: ["**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp}"],
    },
    manifest: {
      name: "Consent Wallet",
      short_name: "ConsentWallet",
      description:
        "Stop spam. Stay in control. Manage which brands can message & call you.",
      start_url: "/",
      display: "standalone",
      background_color: "#f5f7fa",
      theme_color: "#3b82f6",
      icons: [
        {
          src: "/favicon.svg",
          sizes: "any",
          type: "image/svg+xml",
          purpose: "any",
        },
      ],
    },
  },
  postcss: {
    plugins: {
      tailwindcss: { config: "./tailwind.config.ts" },
      autoprefixer: {},
    },
  },
  vite: {
    resolve: {
      alias: {
        "#app-manifest": appManifestStub,
      },
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  components: [
    {
      path: "~/components",
      ignore: ["**/ui/**/index.ts"],
    },
  ],
});
