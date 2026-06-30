/**
 * App env from Nuxt runtimeConfig (populated from `.env` at startup).
 * Prefer this over reading import.meta.env directly in components/stores.
 */
export function useAppEnv() {
  const config = useRuntimeConfig();

  const useMock = computed(() => config.public.useMock !== false);

  return { useMock };
}
