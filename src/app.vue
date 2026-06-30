<script setup lang="ts">
import { Toaster } from "vue-sonner";
import BottomNav from "@/components/BottomNav.vue";
import InstallBottomSheet from "@/components/InstallBottomSheet.vue";
import { installSheetOpen, useInstallNudge } from "@/composables/useInstallNudge";

const { closeInstallSheet, dismissNudge } = useInstallNudge();
</script>

<template>
  <div class="relative mx-auto min-h-screen max-w-lg bg-background">
    <NuxtPage />
    <BottomNav />
    <Toaster position="top-center" rich-colors />
    <InstallBottomSheet
      :open="installSheetOpen"
      @close="closeInstallSheet"
      @dismiss="dismissNudge"
    />
  </div>
</template>
