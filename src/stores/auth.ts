import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "@/services";
import { isUseMock } from "@/services/mockConfig";
import { tryRefresh } from "@/services/http";
import * as walletAuth from "@/services/walletAuth";
import { useBrandStore } from "@/stores/brand";

const STORAGE_KEY = "auth";

interface PersistedAuth {
  loggedIn: boolean;
  phoneNumber: string;
}

function readPersisted(): PersistedAuth {
  if (typeof localStorage === "undefined") {
    return { loggedIn: false, phoneNumber: "" };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PersistedAuth;
  } catch {
    /* ignore */
  }
  return { loggedIn: false, phoneNumber: "" };
}

function digitsFromMasked(masked: string | null | undefined): string {
  if (!masked) return "";
  return masked.replace(/\D/g, "");
}

/**
 * Session state. Mock mode uses localStorage; real mode uses JWT + refresh cookie.
 */
export const useAuthStore = defineStore("auth", () => {
  const persisted = readPersisted();
  const loggedIn = ref(isUseMock() ? persisted.loggedIn : false);
  const phoneNumber = ref(persisted.phoneNumber);
  const mobileMasked = ref<string | null>(null);
  const sessionReady = ref(isUseMock());

  function persist() {
    if (typeof localStorage === "undefined" || !isUseMock()) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ loggedIn: loggedIn.value, phoneNumber: phoneNumber.value })
    );
  }

  function login(phone: string) {
    phoneNumber.value = phone;
    loggedIn.value = true;
    persist();
  }

  async function verifyAndLogin(phone: string, otp: string) {
    await api.verifyOtp({ phone, otp });
    if (isUseMock()) {
      login(phone);
      return;
    }
    const me = await walletAuth.me();
    loggedIn.value = true;
    phoneNumber.value = phone;
    mobileMasked.value = me.mobile_masked ?? null;
    const brandStore = useBrandStore();
    brandStore.applyFromTapCode(me.tap_code);
    await brandStore.applyFromOperator();
  }

  async function restoreSession(): Promise<void> {
    if (isUseMock()) {
      sessionReady.value = true;
      return;
    }
    try {
      const refreshed = await tryRefresh();
      if (!refreshed) {
        loggedIn.value = false;
        return;
      }
      const me = await walletAuth.me();
      if (me.authenticated) {
        loggedIn.value = true;
        mobileMasked.value = me.mobile_masked ?? null;
        const tail = digitsFromMasked(me.mobile_masked);
        if (tail.length >= 4) phoneNumber.value = tail.slice(-10);
        const brandStore = useBrandStore();
        brandStore.applyFromTapCode(me.tap_code);
        await brandStore.applyFromOperator();
      }
    } catch {
      loggedIn.value = false;
    } finally {
      sessionReady.value = true;
    }
  }

  async function logout() {
    if (!isUseMock()) {
      try {
        await walletAuth.logout();
      } catch {
        /* clear local state anyway */
      }
    }
    loggedIn.value = false;
    phoneNumber.value = "";
    mobileMasked.value = null;
    persist();
  }

  return {
    loggedIn,
    phoneNumber,
    mobileMasked,
    sessionReady,
    login,
    verifyAndLogin,
    restoreSession,
    logout,
  };
});
