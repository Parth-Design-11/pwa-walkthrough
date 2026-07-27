<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { reactive, ref, computed } from "vue";
import WalletIcon from "@/components/wallet/WalletIcon.vue";
import WalletToggle from "@/components/wallet/WalletToggle.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import { notifications as seed } from "@/data/walletMock";

const items = reactive(seed.map((n) => ({ ...n })));
const filter = ref("All");
const categories = ["All", "Review", "Report", "Security", "Connected app", "System"];

const filtered = computed(() => (filter.value === "All" ? items : items.filter((n) => n.category === filter.value)));

function markAllRead() {
  items.forEach((n) => (n.unread = false));
}

const prefs = ref({
  educational: true,
  consentActions: true,
  reportUpdates: true,
  securityAlerts: true,
});
</script>

<template>
  <div class="max-w-4xl">
    <WalletPageHeader eyebrow="Updates" title="Notifications">
      <button type="button" class="flex-shrink-0 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted" @click="markAllRead">
        Mark all read
      </button>
    </WalletPageHeader>

    <div class="mb-4 flex gap-1.5 overflow-x-auto scrollbar-hide">
      <button
        v-for="c in categories"
        :key="c"
        type="button"
        :class="['flex-shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors', filter === c ? 'bg-foreground text-background' : 'border border-border bg-card text-muted-foreground hover:text-foreground']"
        @click="filter = c"
      >
        {{ c }}
      </button>
    </div>

    <div class="space-y-2">
      <div
        v-for="n in filtered"
        :key="n.id"
        :class="['flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-sm', n.unread ? 'border-primary/30' : 'border-border']"
      >
        <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
          <WalletIcon :name="n.icon" class="h-5 w-5 text-primary" />
        </span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <p class="font-display text-sm font-bold text-foreground">{{ n.title }}</p>
            <span v-if="n.unread" class="h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
          </div>
          <p class="mt-0.5 text-sm text-muted-foreground">{{ n.body }}</p>
          <p class="mt-1 text-xs text-muted-foreground/70">{{ n.category }} · {{ n.time }}</p>
        </div>
      </div>
    </div>

    <!-- Preferences -->
    <section class="mt-8 rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 class="font-display text-base font-bold text-foreground">Notification preferences</h2>
      <div class="mt-4 space-y-1">
        <div class="flex items-center justify-between border-b border-border/60 py-3">
          <span class="text-sm font-medium text-foreground">Educational notices</span>
          <WalletToggle v-model="prefs.educational" label="Educational notices" />
        </div>
        <div class="flex items-center justify-between border-b border-border/60 py-3">
          <span class="text-sm font-medium text-foreground">Consent-action notices</span>
          <WalletToggle v-model="prefs.consentActions" label="Consent-action notices" />
        </div>
        <div class="flex items-center justify-between border-b border-border/60 py-3">
          <span class="text-sm font-medium text-foreground">Report updates</span>
          <WalletToggle v-model="prefs.reportUpdates" label="Report updates" />
        </div>
        <div class="flex items-center justify-between py-3">
          <div>
            <span class="text-sm font-medium text-foreground">Security alerts</span>
            <p class="text-xs text-muted-foreground">Always on to keep your account safe.</p>
          </div>
          <WalletToggle :model-value="true" label="Security alerts" @update:model-value="() => {}" />
        </div>
      </div>
    </section>
  </div>
</template>
