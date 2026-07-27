<script setup lang="ts">
import { ref } from "vue";
import { useRoute } from "vue-router";
import { Menu, X, ArrowRight } from "lucide-vue-next";
import ConsentOsLogo from "@/components/ConsentOsLogo.vue";
import LanguageSelector from "@/components/enduser/LanguageSelector.vue";

const route = useRoute();
const mobileOpen = ref(false);

const links = [
  { label: "Understand Consent", to: "/end-user/understand-consent" },
  { label: "How It Works", to: "/end-user/how-it-works" },
  { label: "Verify", to: "/end-user/verify" },
  { label: "Help", to: "/end-user/help" },
];

function isActive(to: string) {
  return route.path === to;
}
</script>

<template>
  <header
    class="frosted-surface sticky top-0 z-50 border-b border-border/60"
  >
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <!-- Logo -->
      <NuxtLink to="/end-user" class="flex flex-shrink-0 items-center gap-2.5" aria-label="Consent Wallet home">
        <div class="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
          <ConsentOsLogo class="h-5 w-5" color="#ffffff" />
        </div>
        <div class="leading-none">
          <span class="block font-display text-[15px] font-bold text-foreground">Consent Wallet</span>
          <span class="hidden text-[11px] text-muted-foreground sm:block">Your number. Your choices.</span>
        </div>
      </NuxtLink>

      <!-- Desktop links -->
      <nav class="hidden items-center gap-1 lg:flex">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :class="[
            'rounded-xl px-3 py-2 text-sm font-medium transition-colors',
            isActive(link.to)
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          ]"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <!-- Desktop actions -->
      <div class="hidden items-center gap-2 lg:flex">
        <LanguageSelector />
        <NuxtLink
          to="/login"
          class="rounded-xl px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
        >
          Sign in
        </NuxtLink>
        <NuxtLink
          to="/login"
          class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-card transition-transform hover:bg-primary/90 active:scale-[0.98]"
        >
          Check my consents
          <ArrowRight class="h-4 w-4" />
        </NuxtLink>
      </div>

      <!-- Mobile toggle -->
      <div class="flex items-center gap-1 lg:hidden">
        <LanguageSelector />
        <button
          type="button"
          class="rounded-xl p-2 text-foreground transition-colors hover:bg-muted"
          :aria-expanded="mobileOpen"
          aria-label="Toggle menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Mobile menu -->
    <Transition name="menu">
      <div v-if="mobileOpen" class="border-t border-border/60 bg-card/95 px-4 py-3 lg:hidden">
        <nav class="flex flex-col gap-1">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            @click="mobileOpen = false"
          >
            {{ link.label }}
          </NuxtLink>
          <div class="my-2 h-px bg-border" />
          <NuxtLink
            to="/login"
            class="rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            @click="mobileOpen = false"
          >
            Sign in
          </NuxtLink>
          <NuxtLink
            to="/login"
            class="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-card"
            @click="mobileOpen = false"
          >
            Check my consents
            <ArrowRight class="h-4 w-4" />
          </NuxtLink>
        </nav>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
