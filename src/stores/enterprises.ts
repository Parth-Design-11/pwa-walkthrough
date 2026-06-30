import { defineStore } from "pinia";
import { ref, toRaw } from "vue";
import { api } from "@/services";
import type { Channel, Enterprise } from "@/services/types";
import {
  applyLobConsent,
  applyLobChannels,
  applyBrandRevoke,
  applyEnterpriseConsent,
} from "@/lib/consentLogic";
import { maybeShowInstallNudge } from "@/composables/useInstallNudge";

/**
 * Shared consent data, loaded once via the service layer and reused across
 * screens (Home, Wallet, Enterprise detail). Switches mock/real transparently.
 */
export const useEnterpriseStore = defineStore("enterprises", () => {
  const enterprises = ref<Enterprise[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const loaded = ref(false);

  async function load() {
    loading.value = true;
    error.value = null;
    try {
      enterprises.value = await api.getEnterprises();
      loaded.value = true;
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : "Couldn't load your consents.";
    } finally {
      loading.value = false;
    }
  }

  /** Load once unless a reload is forced (e.g. retry). */
  function ensureLoaded() {
    if (!loaded.value && !loading.value) void load();
  }

  /**
   * Run a mutation optimistically: apply locally for instant UI feedback, then
   * confirm with the service. If the service rejects, revert to the snapshot
   * and rethrow so the caller can surface an error toast.
   */
  async function withOptimistic(
    apply: (list: Enterprise[]) => void,
    persist: () => Promise<void>
  ) {
    const snapshot = toRaw(enterprises.value);
    // Apply to a clone so a failed write never leaves shared/seed data partially
    // mutated; on success the clone becomes the new state, on failure we restore.
    const draft = structuredClone(snapshot);
    apply(draft);
    enterprises.value = draft;
    try {
      await persist();
      maybeShowInstallNudge();
    } catch (e) {
      enterprises.value = snapshot;
      throw e;
    }
  }

  function grantLob(lobId: string, channels: Channel[]) {
    return withOptimistic(
      (list) => applyLobConsent(list, lobId, true, channels),
      () => api.setLobConsent({ lobId, enabled: true, channels })
    );
  }

  function revokeLob(lobId: string, reasonId?: string) {
    return withOptimistic(
      (list) => applyLobConsent(list, lobId, false),
      () => api.setLobConsent({ lobId, enabled: false, reasonId })
    );
  }

  function updateChannels(lobId: string, channels: Channel[]) {
    return withOptimistic(
      (list) => applyLobChannels(list, lobId, channels),
      () => api.updateLobChannels(lobId, channels)
    );
  }

  function revokeBrand(brandId: string, reasonId?: string) {
    return withOptimistic(
      (list) => applyBrandRevoke(list, brandId),
      () => api.revokeBrand(brandId, reasonId)
    );
  }

  function setEnterpriseConsent(enterpriseId: string, enabled: boolean, reasonId?: string) {
    return withOptimistic(
      (list) => applyEnterpriseConsent(list, enterpriseId, enabled),
      () => api.setEnterpriseConsent(enterpriseId, enabled, reasonId)
    );
  }

  function getById(id: string) {
    return enterprises.value.find((e) => e.id === id);
  }

  return {
    enterprises,
    loading,
    error,
    loaded,
    load,
    ensureLoaded,
    getById,
    grantLob,
    revokeLob,
    updateChannels,
    revokeBrand,
    setEnterpriseConsent,
  };
});
