import { ref } from "vue";

const NUDGE_KEY = "consent-hub:install-nudge-shown";

/** Shared open state so App.vue can render the install sheet globally. */
export const installSheetOpen = ref(false);

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function useInstallNudge() {
  function openInstallSheet() {
    installSheetOpen.value = true;
  }

  function closeInstallSheet() {
    installSheetOpen.value = false;
  }

  function dismissNudge() {
    localStorage.setItem(NUDGE_KEY, "1");
    installSheetOpen.value = false;
  }

  return {
    installSheetOpen,
    openInstallSheet,
    closeInstallSheet,
    dismissNudge,
  };
}

/** Call on first home visit — shows sheet once per device (skipped if already installed). */
export function maybeShowInstallNudge() {
  if (isStandalone()) return;
  if (localStorage.getItem(NUDGE_KEY)) return;
  localStorage.setItem(NUDGE_KEY, "1");
  installSheetOpen.value = true;
}
