<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { reactive } from "vue";
import { toast } from "vue-sonner";
import { Check, X, Plug, Clock, ShieldCheck } from "lucide-vue-next";
import { connectedApps } from "@/data/walletMock";
import { stagger } from "@/lib/motionPresets";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";

const apps = reactive(connectedApps.map((a) => ({ ...a })));

function disconnect(id: string) {
  const app = apps.find((a) => a.id === id);
  if (app) {
    app.status = "Paused";
    toast.success(`${app.name} disconnected`);
  }
}
</script>

<template>
  <div class="max-w-4xl">
    <WalletPageHeader
      eyebrow="Access"
      title="Connected apps"
      subtitle="Sensitive actions always need your confirmation."
    />

    <!-- Permission legend -->
    <div class="mb-6 grid gap-3 sm:grid-cols-3">
      <div class="rounded-xl border border-border bg-card p-4">
        <p class="text-sm font-semibold text-primary">Read</p>
        <p class="mt-1 text-xs text-muted-foreground">View summaries, search, read details, preferences and activity.</p>
      </div>
      <div class="rounded-xl border border-border bg-card p-4">
        <p class="text-sm font-semibold text-warning-foreground">Action</p>
        <p class="mt-1 text-xs text-muted-foreground">Modify channels, revoke, report and export — with confirmation.</p>
      </div>
      <div class="rounded-xl border border-border bg-card p-4">
        <p class="text-sm font-semibold text-destructive">Sensitive</p>
        <p class="mt-1 text-xs text-muted-foreground">Approve, bulk actions, security changes — always confirmed by you.</p>
      </div>
    </div>

    <div class="space-y-4">
      <div
        v-for="(app, i) in apps"
        :key="app.id"
        v-motion
        :initial="stagger(i, 50).initial"
        :enter="stagger(i, 50).enter"
        class="rounded-2xl border border-border bg-card p-5 shadow-card"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
              <Plug class="h-5 w-5 text-primary" />
            </span>
            <div>
              <p class="font-display text-base font-bold text-foreground">{{ app.name }}</p>
              <span
                :class="['inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', app.status === 'Connected' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground']"
              >
                {{ app.status }}
              </span>
            </div>
          </div>
          <div class="flex gap-2">
            <button type="button" class="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted" @click="toast.info('Permission editor would open here.')">
              Manage
            </button>
            <button v-if="app.status === 'Connected'" type="button" class="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10" @click="disconnect(app.id)">
              Disconnect
            </button>
          </div>
        </div>

        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Can</p>
            <ul class="space-y-1.5">
              <li v-for="c in app.can" :key="c" class="flex items-center gap-2 text-sm text-foreground">
                <Check class="h-4 w-4 flex-shrink-0 text-success" /> {{ c }}
              </li>
            </ul>
          </div>
          <div>
            <p class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cannot</p>
            <ul class="space-y-1.5">
              <li v-for="c in app.cannot" :key="c" class="flex items-center gap-2 text-sm text-muted-foreground">
                <X class="h-4 w-4 flex-shrink-0 text-destructive" /> {{ c }}
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
          <span class="flex items-center gap-1"><ShieldCheck class="h-3.5 w-3.5" /> Connected {{ app.connectedOn }}</span>
          <span class="flex items-center gap-1"><Clock class="h-3.5 w-3.5" /> Last used {{ app.lastUsed }}</span>
        </div>
        <p v-if="app.recent.length" class="mt-2 text-xs text-muted-foreground">
          Recent: {{ app.recent.join(" · ") }}
        </p>
      </div>
    </div>
  </div>
</template>
