<script setup lang="ts">
import WalletSidebar from "@/components/wallet/WalletSidebar.vue";
import WalletHeader from "@/components/wallet/WalletHeader.vue";
import { useWalletContext } from "@/composables/useWalletContext";

const { sidebarOpen } = useWalletContext();
</script>

<template>
  <div class="min-h-screen bg-background">
    <!-- Fixed desktop sidebar -->
    <div class="fixed inset-y-0 left-0 z-40 hidden lg:block">
      <WalletSidebar />
    </div>

    <!-- Mobile drawer -->
    <Transition name="overlay">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm lg:hidden"
        @click="sidebarOpen = false"
      />
    </Transition>
    <Transition name="drawer">
      <div v-if="sidebarOpen" class="fixed inset-y-0 left-0 z-50 lg:hidden">
        <WalletSidebar />
      </div>
    </Transition>

    <!-- Main -->
    <div class="lg:pl-64">
      <WalletHeader />
      <main class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.25s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateX(-100%);
}
.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.25s ease;
}
.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}
</style>
