/**
 * Runs first — syncs runtimeConfig from `.env` into the app before other plugins.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const useMock = config.public.useMock !== false;

  if (!useMock && !config.walletApiBase) {
    console.warn(
      "[consent-hub] NUXT_PUBLIC_USE_MOCK=false but WALLET_API_BASE_URL is empty. BFF /api/* calls will fail until it is set in .env."
    );
  }
});
