import { ref, computed } from "vue";
import { mobileNumbers } from "@/data/walletMock";

/** Module-level singletons so the header, sidebar and pages share one context. */
const activeNumberId = ref(mobileNumbers[0].id);
const globalSearch = ref("");
const sidebarOpen = ref(false);

export function useWalletContext() {
  const activeNumber = computed(
    () => mobileNumbers.find((n) => n.id === activeNumberId.value) ?? mobileNumbers[0]
  );

  function setActiveNumber(id: string) {
    activeNumberId.value = id;
  }

  return {
    numbers: mobileNumbers,
    activeNumber,
    activeNumberId,
    setActiveNumber,
    globalSearch,
    sidebarOpen,
  };
}
