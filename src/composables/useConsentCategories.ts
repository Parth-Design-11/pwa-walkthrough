import { type Ref } from "vue";
import { api } from "@/services";
import { useAppAsyncData } from "@/composables/useAppAsyncData";
import type { ConsentCategory } from "@/services/types";

async function fetchConsentCategories(): Promise<ConsentCategory[]> {
  return api.getConsentCategories();
}

let shared: {
  categories: Ref<ConsentCategory[] | undefined>;
  loading: Ref<boolean>;
  error: Ref<string | null>;
  reload: () => Promise<void>;
} | null = null;

/** Industry categories (`GET /consent/categories`) for wallet filters. */
export function useConsentCategories() {
  if (!shared) {
    const { data, loading, error, reload } = useAppAsyncData(fetchConsentCategories);
    shared = { categories: data, loading, error, reload };
  }
  return shared;
}
