import { api } from "@/services";
import { useAppAsyncData } from "@/composables/useAppAsyncData";

export function useNotifications() {
  const { data, loading, error, reload } = useAppAsyncData(() =>
    api.getNotifications()
  );
  return { notifications: data, loading, error, reload };
}
