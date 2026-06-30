<script setup lang="ts">
import { Smartphone, Share, Check, Download } from "lucide-vue-next";
import { toast } from "vue-sonner";
import BottomSheet from "@/components/BottomSheet.vue";
import { usePwaInstall } from "@/composables/usePwaInstall";

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "dismiss"): void;
}>();

const { isInstalled, isIOS, deferredPrompt, promptInstall } = usePwaInstall();

async function handleInstall() {
  const result = await promptInstall();
  if (result === "accepted") {
    toast.success("App installed successfully");
    emit("close");
  } else if (result === "dismissed") {
    emit("close");
  }
}

function handleNotNow() {
  emit("dismiss");
}
</script>

<template>
  <BottomSheet
    :open="open"
    title="Add to Home Screen"
    description="Install Consent Wallet for quick access"
    @close="emit('close')"
  >
    <div class="space-y-4 overflow-y-auto px-5 pb-6">
      <div v-if="isInstalled" class="flex flex-col items-center gap-3 py-6 text-center">
        <div class="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
          <Check class="h-7 w-7 text-accent" />
        </div>
        <p class="text-sm font-semibold text-card-foreground">Already installed</p>
        <p class="text-xs text-muted-foreground">Consent Wallet is on your home screen.</p>
      </div>

      <template v-else-if="isIOS">
        <div class="rounded-xl border border-border bg-secondary/30 p-4">
          <p class="mb-3 text-sm font-semibold text-card-foreground">On iPhone or iPad:</p>
          <ol class="space-y-3 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">1</span>
              Tap the <Share class="mx-0.5 inline h-4 w-4" /> Share button in Safari
            </li>
            <li class="flex items-start gap-2">
              <span class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">2</span>
              Scroll down and tap <strong class="text-card-foreground">Add to Home Screen</strong>
            </li>
            <li class="flex items-start gap-2">
              <span class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">3</span>
              Tap <strong class="text-card-foreground">Add</strong> to confirm
            </li>
          </ol>
        </div>
      </template>

      <template v-else>
        <div class="flex flex-col items-center gap-3 py-4 text-center">
          <div class="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
            <Smartphone class="h-7 w-7 text-accent" />
          </div>
          <p v-if="deferredPrompt" class="text-sm text-muted-foreground">
            Install Consent Wallet directly from your browser for one-tap access.
          </p>
          <p v-else class="text-sm text-muted-foreground">
            Open your browser menu and choose
            <strong class="text-card-foreground"> Install app </strong>
            or
            <strong class="text-card-foreground"> Add to Home Screen</strong>.
          </p>
        </div>
      </template>
    </div>

    <template v-if="!isInstalled" #footer>
      <div class="flex flex-col gap-2">
        <button
          v-if="!isIOS && deferredPrompt"
          class="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground"
          @click="handleInstall"
        >
          <Download class="h-4 w-4" />
          Install App
        </button>
        <button
          class="h-11 w-full rounded-xl text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          @click="handleNotNow"
        >
          Not now
        </button>
      </div>
    </template>
  </BottomSheet>
</template>
