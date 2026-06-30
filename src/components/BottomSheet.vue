<script setup lang="ts">
import { X } from "lucide-vue-next";

withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    maxHeight?: string;
  }>(),
  {
    description: undefined,
    maxHeight: "70vh",
  }
);

const emit = defineEmits<{
  (e: "close"): void;
}>();
</script>

<template>
  <Transition name="sheet-backdrop">
    <div
      v-if="open"
      class="fixed inset-0 z-[100] flex items-end justify-center"
    >
      <div
        class="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        @click="emit('close')"
      />
      <Transition name="sheet-panel" appear>
        <div
          v-if="open"
          class="relative flex w-full max-w-lg flex-col rounded-t-2xl bg-card shadow-elevated"
          :style="{ maxHeight }"
        >
          <div class="flex flex-shrink-0 items-center justify-between px-5 pb-3 pt-5">
            <div class="min-w-0 flex-1 pr-3">
              <h3 class="font-display text-base font-bold text-card-foreground">{{ title }}</h3>
              <p v-if="description" class="mt-0.5 text-sm text-muted-foreground">{{ description }}</p>
            </div>
            <button
              class="flex-shrink-0 rounded-lg p-1.5 transition-colors hover:bg-secondary"
              aria-label="Close"
              @click="emit('close')"
            >
              <X class="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
            <slot />
          </div>
          <div v-if="$slots.footer" class="flex-shrink-0 border-t border-border px-5 py-4">
            <slot name="footer" />
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.sheet-backdrop-enter-active,
.sheet-backdrop-leave-active {
  transition: opacity 0.22s ease;
}
.sheet-backdrop-enter-from,
.sheet-backdrop-leave-to {
  opacity: 0;
}

.sheet-panel-enter-active {
  transition: transform 0.38s cubic-bezier(0.32, 0.72, 0, 1);
}
.sheet-panel-leave-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.sheet-panel-enter-from,
.sheet-panel-leave-to {
  transform: translateY(100%);
}
</style>
