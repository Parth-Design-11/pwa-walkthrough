/** Snapshot of env vars exposed via Nuxt runtimeConfig (from `.env` at startup). */
export type AppEnv = {
  /** Mock data layer vs real Wallet API via BFF. Default true when unset. */
  useMock: boolean;
  /** True when `WALLET_API_BASE_URL` is set (client-safe flag). */
  walletApiConfigured: boolean;
  /** Upstream Wallet API origin — server-only; empty string on client. */
  walletApiBase: string;
};

export type AppEnvPublicConfig = {
  useMock?: boolean;
  walletApiConfigured?: boolean;
};

let cached: AppEnv | null = null;

function buildAppEnv(
  publicConfig: AppEnvPublicConfig,
  walletApiBase = ""
): AppEnv {
  return {
    useMock: publicConfig.useMock !== false,
    walletApiConfigured: Boolean(publicConfig.walletApiConfigured),
    walletApiBase,
  };
}

/** Node/test fallback — never reads `.env` files (see nuxt.config / vitest.config for that). */
function fromNodeEnv(): AppEnv {
  return buildAppEnv(
    {
      useMock: process.env.NUXT_PUBLIC_USE_MOCK !== "false",
      walletApiConfigured: Boolean(process.env.WALLET_API_BASE_URL),
    },
    process.env.WALLET_API_BASE_URL ?? ""
  );
}

/** Browser fallback when runtimeConfig is unavailable (should not happen in normal Nuxt boot). */
function fromImportMetaEnv(): AppEnv {
  return buildAppEnv({
    useMock: import.meta.env.NUXT_PUBLIC_USE_MOCK !== "false",
    walletApiConfigured: false,
  });
}

/**
 * Cache env from runtimeConfig.public (client-safe).
 * Pass plain values only — do not pass the runtimeConfig proxy into this function.
 */
export function initAppEnv(
  publicConfig: AppEnvPublicConfig,
  walletApiBase?: string
): AppEnv {
  cached = buildAppEnv(publicConfig, walletApiBase ?? "");
  return cached;
}

/** Read public runtimeConfig fields without passing the config proxy downstream. */
export function initAppEnvFromRuntimeConfig(
  config: { public: AppEnvPublicConfig },
  walletApiBase?: string
): AppEnv {
  return initAppEnv(
    {
      useMock: config.public.useMock,
      walletApiConfigured: config.public.walletApiConfigured,
    },
    walletApiBase
  );
}

/** Cached env snapshot; falls back to runtimeConfig.public when not yet initialized. */
export function getAppEnv(): AppEnv {
  if (cached) return cached;

  try {
    return initAppEnvFromRuntimeConfig(useRuntimeConfig());
  } catch {
    return import.meta.server ? fromNodeEnv() : fromImportMetaEnv();
  }
}

export function isRealApiMode(): boolean {
  return !getAppEnv().useMock;
}
