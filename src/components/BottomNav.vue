<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Home, Wallet, User } from "lucide-vue-next";

// Assistant tab intentionally removed from this build.
const tabs = [
  { path: "/", label: "Home", icon: Home },
  { path: "/wallet", label: "My Wallet", icon: Wallet },
  { path: "/profile", label: "Profile", icon: User },
];

const route = useRoute();
const router = useRouter();

const show = computed(() =>
  ["/", "/wallet", "/profile"].includes(route.path)
);
</script>

<template>
  <nav
    v-if="show"
    class="frosted-surface fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 pb-[env(safe-area-inset-bottom)]"
  >
    <div class="mx-auto flex h-16 max-w-lg items-center justify-around">
      <button
        v-for="tab in tabs"
        :key="tab.path"
        class="relative flex flex-col items-center gap-0.5 px-4 py-1 transition-colors"
        @click="router.push(tab.path)"
      >
        <component
          :is="tab.icon"
          :class="[
            'relative z-10 h-5 w-5 transition-colors',
            route.path === tab.path ? 'text-accent' : 'text-muted-foreground',
          ]"
        />
        <span
          :class="[
            'relative z-10 text-[10px] font-medium transition-colors',
            route.path === tab.path ? 'text-accent' : 'text-muted-foreground',
          ]"
        >
          {{ tab.label }}
        </span>
      </button>
    </div>
  </nav>
</template>
