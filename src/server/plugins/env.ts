export default defineNitroPlugin(() => {
  const config = useRuntimeConfig();

  if (config.public.useMock === false && !config.walletApiBase) {
    console.warn(
      "[consent-hub] WALLET_API_BASE_URL is not configured. Set it in .env for real API mode."
    );
  }
});
