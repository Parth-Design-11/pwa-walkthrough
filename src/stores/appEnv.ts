import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { AppEnv } from "@/config/appEnv";

export type AppEnvDetails = {
  mode: "mock" | "real";
  useMock: boolean;
  walletApiConfigured: boolean;
  /** Set on server; masked on client for safety. */
  walletApiBase: string;
  loadedAt: string | null;
};

/**
 * Read-only snapshot of startup env (from `.env` → runtimeConfig).
 * Hydrated once by `plugins/00.env.ts` on app boot.
 */
export const useAppEnvStore = defineStore("appEnv", () => {
  const loaded = ref(false);
  const useMock = ref(true);
  const walletApiConfigured = ref(false);
  const walletApiBase = ref("");
  const loadedAt = ref<string | null>(null);

  const mode = computed<"mock" | "real">(() => (useMock.value ? "mock" : "real"));

  const details = computed<AppEnvDetails>(() => ({
    mode: mode.value,
    useMock: useMock.value,
    walletApiConfigured: walletApiConfigured.value,
    walletApiBase: walletApiBase.value || "(client — server-only)",
    loadedAt: loadedAt.value,
  }));

  function hydrate(env: AppEnv): void {
    useMock.value = env.useMock;
    walletApiConfigured.value = env.walletApiConfigured;
    walletApiBase.value = env.walletApiBase;
    loadedAt.value = new Date().toISOString();
    loaded.value = true;
  }

  return {
    loaded,
    useMock,
    walletApiConfigured,
    walletApiBase,
    loadedAt,
    mode,
    details,
    hydrate,
  };
});
