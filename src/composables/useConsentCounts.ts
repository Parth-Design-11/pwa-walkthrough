import { type Ref } from "vue";
import { isUseMock } from "@/services/mockConfig";
import { api } from "@/services";
import { deriveConsentCounts } from "@/lib/consentLogic";
import { useEnterpriseStore } from "@/stores/enterprises";
import { useAppAsyncData } from "@/composables/useAppAsyncData";
import type { ConsentCounts } from "@/services/types";

async function fetchConsentCounts(): Promise<ConsentCounts> {
  if (isUseMock()) {
    const store = useEnterpriseStore();
    await store.ensureLoaded();
    return deriveConsentCounts(store.enterprises);
  }
  try {
    return await api.getConsentCounts();
  } catch {
    const store = useEnterpriseStore();
    await store.ensureLoaded();
    return deriveConsentCounts(store.enterprises);
  }
}

let shared: {
  counts: Ref<ConsentCounts | undefined>;
  loading: Ref<boolean>;
  error: Ref<string | null>;
  reload: () => Promise<void>;
} | null = null;

/** Subscriber consent counts (`GET /consent/count`). Shared singleton for Home stats. */
export function useConsentCounts() {
  if (!shared) {
    const { data, loading, error, reload } = useAppAsyncData(fetchConsentCounts);
    shared = { counts: data, loading, error, reload };
  }
  return shared;
}
