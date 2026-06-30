import { api } from "@/services";
import { useAppAsyncData } from "@/composables/useAppAsyncData";

export function useRevokeReasons() {
  const { data, loading, error, reload } = useAppAsyncData(() => api.getRevokeReasons());
  return { reasons: data, loading, error, reload };
}
