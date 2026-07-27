<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { User, Smartphone, Globe, Download, ShieldCheck, LogOut, Check } from "lucide-vue-next";
import WalletToggle from "@/components/wallet/WalletToggle.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import LanguageSelector from "@/components/enduser/LanguageSelector.vue";
import { useWalletContext } from "@/composables/useWalletContext";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const auth = useAuthStore();
const { activeNumber, numbers } = useWalletContext();

const name = ref("Aarav Sharma");
const sharedDevice = ref(false);

async function logout() {
  await auth.logout();
  router.push("/end-user");
}
</script>

<template>
  <div class="max-w-3xl">
    <WalletPageHeader eyebrow="Account" title="Profile" />

    <!-- Identity -->
    <section class="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div class="flex items-center gap-4">
        <span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <User class="h-7 w-7 text-primary" />
        </span>
        <div class="flex-1">
          <input v-model="name" class="w-full rounded-lg border border-border bg-background px-3 py-2 font-display text-base font-bold text-foreground" />
        </div>
      </div>

      <div class="mt-4 space-y-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your numbers</p>
        <div v-for="n in numbers" :key="n.id" class="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
          <span class="flex items-center gap-2.5">
            <Smartphone class="h-4 w-4 text-primary" />
            <span class="text-sm font-medium text-foreground">+91 {{ n.masked }}</span>
            <span class="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-secondary-foreground">{{ n.label }}</span>
          </span>
          <span v-if="n.id === activeNumber.id" class="flex items-center gap-1 text-xs font-semibold text-success"><Check class="h-3.5 w-3.5" /> Selected</span>
        </div>
      </div>
    </section>

    <!-- Language -->
    <section class="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
      <div class="flex items-center gap-3">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><Globe class="h-5 w-5 text-primary" /></span>
        <div>
          <p class="font-display text-sm font-bold text-foreground">Language</p>
          <p class="text-xs text-muted-foreground">Applies across the app</p>
        </div>
      </div>
      <LanguageSelector />
    </section>

    <!-- Shared device -->
    <section class="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
      <div class="flex items-center gap-3">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><ShieldCheck class="h-5 w-5 text-primary" /></span>
        <div>
          <p class="font-display text-sm font-bold text-foreground">I am using a shared device</p>
          <p class="text-xs text-muted-foreground">Shorter session, no persistent login, extra masking.</p>
        </div>
      </div>
      <WalletToggle v-model="sharedDevice" label="Shared device" />
    </section>

    <!-- Install + logout -->
    <div class="mt-6 flex flex-col gap-3 sm:flex-row">
      <button type="button" class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted" @click="toast.info('Install prompt would appear here.')">
        <Download class="h-4 w-4" /> Install the app
      </button>
      <button type="button" class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-3 text-sm font-semibold text-destructive hover:bg-destructive/10" @click="logout">
        <LogOut class="h-4 w-4" /> Sign out
      </button>
    </div>
  </div>
</template>
