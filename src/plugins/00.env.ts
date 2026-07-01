import { initAppEnvFromRuntimeConfig } from "@/config/appEnv";
import { useAppEnvStore } from "@/stores/appEnv";

/**
 * Runs first — loads runtimeConfig.public (from `.env`) into env cache + Pinia store.
 * Never reads server-only runtimeConfig keys (e.g. walletApiBase) on the client.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const env = initAppEnvFromRuntimeConfig(config);
  const store = useAppEnvStore();
  store.hydrate(env);

  if (!env.useMock && !env.walletApiConfigured) {
    console.warn(
      "[consent-hub] NUXT_PUBLIC_USE_MOCK=false but WALLET_API_BASE_URL is empty. BFF /api/* calls will fail until it is set in .env."
    );
  }

  if (import.meta.dev) {
    console.info("[consent-hub] App env loaded", store.details);
  }
});
