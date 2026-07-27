<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import {
  LayoutDashboard,
  Wallet,
  Inbox,
  Flag,
  SlidersHorizontal,
  History,
  FileWarning,
  Plug,
  Compass,
} from "lucide-vue-next";
import ConsentOsLogo from "@/components/ConsentOsLogo.vue";
import WalletAccountMenu from "@/components/wallet/WalletAccountMenu.vue";
import { useWalletContext } from "@/composables/useWalletContext";
import { overviewStats } from "@/data/walletMock";

const route = useRoute();
const { sidebarOpen } = useWalletContext();
const stats = overviewStats();

const nav = [
  { label: "Overview", to: "/wallet/overview", icon: LayoutDashboard },
  { label: "My Consents", to: "/wallet/consents", icon: Wallet },
  { label: "Needs My Review", to: "/wallet/review", icon: Inbox, badge: stats.needsReview },
  { label: "Reported", to: "/wallet/reported", icon: Flag, badge: stats.reported },
  { label: "Preferences", to: "/wallet/preferences", icon: SlidersHorizontal },
  { label: "Activity", to: "/wallet/activity", icon: History },
  { label: "Reports", to: "/wallet/reports", icon: FileWarning },
  { label: "Connected Apps", to: "/wallet/connected-apps", icon: Plug },
  { label: "Discover", to: "/wallet/discover", icon: Compass },
];

function isActive(to: string) {
  return route.path === to;
}

function close() {
  sidebarOpen.value = false;
}
</script>

<template>
  <aside class="flex h-full w-64 flex-col border-r border-border bg-card">
    <!-- Logo -->
    <div class="flex h-16 flex-shrink-0 items-center gap-2.5 border-b border-border px-5">
      <div class="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
        <ConsentOsLogo class="h-5 w-5" color="#ffffff" />
      </div>
      <div class="leading-none">
        <p class="font-display text-[15px] font-bold text-foreground">Consent Wallet</p>
        <p class="text-[11px] text-muted-foreground">Your number. Your choices.</p>
      </div>
    </div>

    <!-- Nav -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <NuxtLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        :class="[
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          isActive(item.to)
            ? 'bg-primary text-primary-foreground shadow-card'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        ]"
        @click="close"
      >
        <component :is="item.icon" class="h-[18px] w-[18px] flex-shrink-0" />
        <span class="flex-1">{{ item.label }}</span>
        <span
          v-if="item.badge"
          :class="[
            'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold',
            isActive(item.to)
              ? 'bg-primary-foreground/25 text-primary-foreground'
              : 'bg-primary/10 text-primary',
          ]"
        >
          {{ item.badge }}
        </span>
      </NuxtLink>
    </nav>

    <!-- Account (primary real estate, bottom-left) -->
    <div class="flex-shrink-0 border-t border-border p-3">
      <WalletAccountMenu />
    </div>
  </aside>
</template>
