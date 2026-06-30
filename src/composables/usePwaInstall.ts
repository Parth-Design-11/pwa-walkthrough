import { ref, onMounted, onBeforeUnmount } from "vue";

export function usePwaInstall() {
  const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null);
  const isInstalled = ref(false);
  const isIOS = /iphone|ipad|ipod/i.test(
    typeof navigator !== "undefined" ? navigator.userAgent : ""
  );
  const isAndroid = /android/i.test(
    typeof navigator !== "undefined" ? navigator.userAgent : ""
  );

  function checkInstalled() {
    if (typeof window === "undefined") return;
    isInstalled.value =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
  }

  function onBeforeInstall(e: Event) {
    e.preventDefault();
    deferredPrompt.value = e as BeforeInstallPromptEvent;
  }

  function onAppInstalled() {
    isInstalled.value = true;
    deferredPrompt.value = null;
  }

  onMounted(() => {
    checkInstalled();
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    window.removeEventListener("appinstalled", onAppInstalled);
  });

  async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
    if (isInstalled.value) return "unavailable";
    if (deferredPrompt.value) {
      await deferredPrompt.value.prompt();
      const { outcome } = await deferredPrompt.value.userChoice;
      if (outcome === "accepted") {
        isInstalled.value = true;
        deferredPrompt.value = null;
        return "accepted";
      }
      return "dismissed";
    }
    return "unavailable";
  }

  return {
    deferredPrompt,
    isInstalled,
    isIOS,
    isAndroid,
    canNativeInstall: deferredPrompt,
    promptInstall,
    checkInstalled,
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
