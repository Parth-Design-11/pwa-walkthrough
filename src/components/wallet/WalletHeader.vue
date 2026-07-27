<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Menu, Search, Bell } from "lucide-vue-next";
import LanguageSelector from "@/components/enduser/LanguageSelector.vue";
import { useWalletContext } from "@/composables/useWalletContext";
import { notifications } from "@/data/walletMock";

const router = useRouter();
const { globalSearch, sidebarOpen } = useWalletContext();

const unread = computed(() => notifications.filter((n) => n.unread).length);

function submitSearch() {
  router.push({ path: "/wallet/consents", query: globalSearch.value ? { q: globalSearch.value } : {} });
}
</script>

<template>
  <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:px-6">
    <!-- Mobile menu -->
    <button
      type="button"
      class="rounded-xl p-2 text-foreground transition-colors hover:bg-muted lg:hidden"
      aria-label="Open menu"
      @click="sidebarOpen = true"
    >
      <Menu class="h-5 w-5" />
    </button>

    <!-- Global search (primary) -->
    <form class="flex max-w-xl flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3.5 transition-colors focus-within:border-primary/50" @submit.prevent="submitSearch">
      <Search class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
      <input
        v-model="globalSearch"
        placeholder="Search within my consents"
        class="h-10 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
    </form>

    <div class="ml-auto flex items-center gap-1">
      <LanguageSelector />
      <NuxtLink
        to="/wallet/notifications"
        class="relative rounded-xl p-2.5 text-foreground transition-colors hover:bg-muted"
        aria-label="Notifications"
      >
        <Bell class="h-5 w-5" />
        <span
          v-if="unread > 0"
          class="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground"
        >{{ unread }}</span>
      </NuxtLink>
    </div>
  </header>
</template>
