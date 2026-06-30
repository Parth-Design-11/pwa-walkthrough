import { defineStore } from "pinia";
import { ref, watch, computed } from "vue";
import { isUseMock } from "@/services/mockConfig";
import type { BrandTheme } from "@/services/openapiTypes";
import { operatorToBrandKey, tapCodeToBrandKey } from "@/services/mappers";
import * as walletAuth from "@/services/walletAuth";

export type Brand = "jio" | "airtel" | "vi" | "generic";

const BRANDS: Brand[] = ["jio", "airtel", "vi", "generic"];
const STORAGE_KEY = "brand";

/**
 * Owns the active operator brand. In real mode, driven by bootstrap tap_code
 * and GET /operator after login. In mock mode, user can cycle brands manually.
 */
export const useBrandStore = defineStore("brand", () => {
  const stored = (typeof localStorage !== "undefined" &&
    (localStorage.getItem(STORAGE_KEY) as Brand)) as Brand | null;
  const brand = ref<Brand>(stored && BRANDS.includes(stored) ? stored : "airtel");
  const serverTheme = ref<BrandTheme | null>(null);

  const canCycleBrand = computed(() => isUseMock());

  function applyDataBrand(b: Brand) {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-brand", b);
    }
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, b);
    }
  }

  function applyServerTheme(theme: BrandTheme | null | undefined) {
    serverTheme.value = theme ?? null;
    if (!theme || typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--primary", hexToHsl(theme.primary_color));
    root.style.setProperty("--accent", hexToHsl(theme.primary_color));
    if (theme.gradient_start && theme.gradient_end) {
      root.style.setProperty(
        "--hero-gradient",
        `linear-gradient(135deg, ${theme.gradient_start}, ${theme.gradient_end})`
      );
    }
  }

  function hexToHsl(hex: string): string {
    const cleaned = hex.replace("#", "");
    if (cleaned.length !== 6) return "0 0% 50%";
    const r = parseInt(cleaned.slice(0, 2), 16) / 255;
    const g = parseInt(cleaned.slice(2, 4), 16) / 255;
    const b = parseInt(cleaned.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / d + 2) / 6;
          break;
        default:
          h = ((r - g) / d + 4) / 6;
      }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  }

  applyDataBrand(brand.value);
  watch(brand, applyDataBrand);

  function setBrand(b: Brand) {
    brand.value = b;
  }

  function cycleBrand() {
    if (!canCycleBrand.value) return;
    const idx = BRANDS.indexOf(brand.value);
    brand.value = BRANDS[(idx + 1) % BRANDS.length];
  }

  function applyBootstrapTheme(theme: BrandTheme | null | undefined) {
    applyServerTheme(theme);
    if (theme?.tap_code) {
      setBrand(tapCodeToBrandKey(theme.tap_code));
    }
  }

  async function applyFromOperator() {
    if (isUseMock()) return;
    try {
      const op = await walletAuth.getOperator();
      setBrand(operatorToBrandKey(op.operator));
    } catch {
      /* keep current brand */
    }
  }

  function applyFromTapCode(tap: string | null | undefined) {
    if (tap) setBrand(tapCodeToBrandKey(tap));
  }

  return {
    brand,
    serverTheme,
    canCycleBrand,
    setBrand,
    cycleBrand,
    applyBootstrapTheme,
    applyFromOperator,
    applyFromTapCode,
  };
});
