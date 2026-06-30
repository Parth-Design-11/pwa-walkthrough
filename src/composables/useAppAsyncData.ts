import { ref, type Ref } from "vue";

export interface AppAsyncData<T> {
  data: Ref<T | undefined>;
  loading: Ref<boolean>;
  error: Ref<string | null>;
  reload: () => Promise<void>;
}

/**
 * Generic async loader exposing the loading / error / data contract every screen
 * uses. `reload` is wired to the "Retry" affordance in AsyncState.
 *
 * Named useAppAsyncData to avoid clashing with Nuxt's built-in useAsyncData.
 */
export function useAppAsyncData<T>(fetcher: () => Promise<T>): AppAsyncData<T> {
  const data = ref<T>() as Ref<T | undefined>;
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function reload() {
    loading.value = true;
    error.value = null;
    try {
      data.value = await fetcher();
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : "Something went wrong. Please retry.";
    } finally {
      loading.value = false;
    }
  }

  void reload();

  return { data, loading, error, reload };
}
