import { api } from "@/services";
import { useAppAsyncData } from "@/composables/useAppAsyncData";

export function useComplaints() {
  const { data, loading, error, reload } = useAppAsyncData(() =>
    api.getComplaints()
  );
  return { complaints: data, loading, error, reload };
}
