import { storeToRefs } from "pinia";
import { useAppEnvStore } from "@/stores/appEnv";

/**
 * Reactive app env from the Pinia store (hydrated at startup from `.env`).
 * Prefer this over reading `import.meta.env` or `process.env` in UI code.
 */
export function useAppEnv() {
  const store = useAppEnvStore();
  const { useMock, walletApiConfigured, mode, details, loaded } = storeToRefs(store);

  return { useMock, walletApiConfigured, mode, details, loaded, env: details };
}
