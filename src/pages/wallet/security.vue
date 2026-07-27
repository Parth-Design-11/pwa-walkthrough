<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { reactive, markRaw } from "vue";
import { toast } from "vue-sonner";
import { Monitor, Smartphone, ShieldCheck, LogOut, KeyRound, Lock } from "lucide-vue-next";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";

const sessions = reactive([
  { id: "s1", device: "Chrome · Windows", location: "Hyderabad, IN", lastActive: "Active now", current: true, icon: markRaw(Monitor) },
  { id: "s2", device: "Consent Wallet PWA · Android", location: "Hyderabad, IN", lastActive: "2 hours ago", current: false, icon: markRaw(Smartphone) },
  { id: "s3", device: "Safari · iPhone", location: "Bengaluru, IN", lastActive: "3 days ago", current: false, icon: markRaw(Smartphone) },
]);

function endSession(id: string) {
  const idx = sessions.findIndex((s) => s.id === id);
  if (idx > -1) {
    sessions.splice(idx, 1);
    toast.success("Session signed out");
  }
}
function signOutAll() {
  toast.success("Signed out of all other devices");
  for (let i = sessions.length - 1; i >= 0; i--) if (!sessions[i].current) sessions.splice(i, 1);
}
</script>

<template>
  <div class="max-w-3xl">
    <WalletPageHeader eyebrow="Account" title="Security" />

    <!-- Reauth notice -->
    <div class="mb-6 flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
      <Lock class="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
      <p class="text-sm leading-relaxed text-foreground">
        Sensitive actions — approving consent, bulk changes, security changes — require re-verifying
        your identity with a one-time password.
      </p>
    </div>

    <!-- Sessions -->
    <section class="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="font-display text-base font-bold text-foreground">Active sessions</h2>
        <button type="button" class="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted" @click="signOutAll">
          Sign out all other devices
        </button>
      </div>
      <div class="space-y-2">
        <div v-for="s in sessions" :key="s.id" class="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
          <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
            <component :is="s.icon" class="h-5 w-5 text-foreground" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="flex items-center gap-2 text-sm font-medium text-foreground">
              {{ s.device }}
              <span v-if="s.current" class="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">This device</span>
            </p>
            <p class="text-xs text-muted-foreground">{{ s.location }} · {{ s.lastActive }}</p>
          </div>
          <button v-if="!s.current" type="button" class="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive" aria-label="End session" @click="endSession(s.id)">
            <LogOut class="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>

    <!-- Options -->
    <section class="mt-6 grid gap-4 sm:grid-cols-2">
      <button type="button" class="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 text-left shadow-sm hover:border-primary/40" @click="toast.info('Re-verification flow would start here.')">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><KeyRound class="h-5 w-5 text-primary" /></span>
        <div>
          <p class="font-display text-sm font-bold text-foreground">Re-verify identity</p>
          <p class="mt-0.5 text-xs text-muted-foreground">Confirm your number before a sensitive action.</p>
        </div>
      </button>
      <button type="button" class="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 text-left shadow-sm hover:border-primary/40" @click="toast.info('Shared-device mode toggled from Profile.')">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><ShieldCheck class="h-5 w-5 text-primary" /></span>
        <div>
          <p class="font-display text-sm font-bold text-foreground">Shared-device mode</p>
          <p class="mt-0.5 text-xs text-muted-foreground">Shorter sessions and extra masking on shared devices.</p>
        </div>
      </button>
    </section>
  </div>
</template>
