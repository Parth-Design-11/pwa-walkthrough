import { api } from "@/services";
import { useAppAsyncData } from "@/composables/useAppAsyncData";

export function useActivity() {
  const { data, loading, error, reload } = useAppAsyncData(() => api.getActivity());
  return { activity: data, loading, error, reload };
}
