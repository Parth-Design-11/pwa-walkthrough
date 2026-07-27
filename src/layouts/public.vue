<script setup lang="ts">
import PublicNav from "@/components/enduser/PublicNav.vue";
import PublicFooter from "@/components/enduser/PublicFooter.vue";
import AwarenessChatbot from "@/components/enduser/AwarenessChatbot.vue";
</script>

<template>
  <div class="flex min-h-screen flex-col bg-background">
    <PublicNav />
    <main class="flex-1">
      <slot />
    </main>
    <PublicFooter />
    <AwarenessChatbot />
  </div>
</template>
