import { initAppEnvFromRuntimeConfig } from "../../config/appEnv";
import { loadEnvFile } from "../../utils/loadEnvFile";

export default defineNitroPlugin(() => {
  loadEnvFile();
  const config = useRuntimeConfig();
  const env = initAppEnvFromRuntimeConfig(config, config.walletApiBase);

  if (!env.useMock && !env.walletApiBase) {
    console.warn(
      "[consent-hub] WALLET_API_BASE_URL is not configured. Set it in .env for real API mode."
    );
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[consent-hub] Server env loaded", {
      mode: env.useMock ? "mock" : "real",
      useMock: env.useMock,
      walletApiConfigured: env.walletApiConfigured,
      walletApiBase: env.walletApiBase || "(not set)",
    });
  }
});
