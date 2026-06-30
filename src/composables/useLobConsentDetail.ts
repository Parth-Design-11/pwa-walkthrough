import { ref, watch, type Ref, type ComputedRef } from "vue";
import { api } from "@/services";
import type { LobConsentDetail } from "@/services/types";

export function useLobConsentDetail(lobId: Ref<string | null> | ComputedRef<string | null>) {
  const detail = ref<LobConsentDetail | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function reload() {
    const id = lobId.value;
    if (!id) {
      detail.value = null;
      return;
    }
    loading.value = true;
    error.value = null;
    try {
      detail.value = await api.getLobConsentDetail(id);
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : "Couldn't load consent details.";
      detail.value = null;
    } finally {
      loading.value = false;
    }
  }

  watch(lobId, () => void reload(), { immediate: true });

  return { detail, loading, error, reload };
}
