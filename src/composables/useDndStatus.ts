import { computed, type Ref } from "vue";
import { isUseMock } from "@/services/mockConfig";
import * as walletAuth from "@/services/walletAuth";
import { useAppAsyncData } from "@/composables/useAppAsyncData";
import {
  DND_STATUS_SAMPLES,
  isNotInDndStatus,
  type DndStatusLabel,
} from "@/lib/dndStatus";
import type { DndStatusData } from "@/services/openapiTypes";

function readMockDndParam(): DndStatusData | null {
  if (globalThis.window === undefined) return null;
  const raw = new URLSearchParams(globalThis.window.location.search).get("mockDnd");
  if (!raw) return null;
  if (raw in DND_STATUS_SAMPLES) {
    return DND_STATUS_SAMPLES[raw as DndStatusLabel];
  }
  return null;
}

async function fetchDndStatus(): Promise<DndStatusData | null> {
  if (isUseMock()) return readMockDndParam();
  return walletAuth.getDndStatus();
}

let shared: {
  dnd: Ref<DndStatusData | null | undefined>;
  loading: Ref<boolean>;
  error: Ref<string | null>;
  reload: () => Promise<void>;
} | null = null;

/**
 * Subscriber DND preference (`POST /dnd/status`). Shared singleton so Home + Wallet
 * do not duplicate the request.
 *
 * Mock QA: `?mockDnd=FullDnd|Promo|PartialDnd|NotInDnd` (OpenAPI labels).
 */
export function useDndStatus() {
  if (!shared) {
    const { data, loading, error, reload } = useAppAsyncData(fetchDndStatus);
    shared = { dnd: data, loading, error, reload };
  }

  const state = shared;
  const isNotInDnd = computed(() => isNotInDndStatus(state.dnd.value ?? null));

  return {
    dnd: state.dnd,
    loading: state.loading,
    error: state.error,
    reload: state.reload,
    isNotInDnd,
  };
}
