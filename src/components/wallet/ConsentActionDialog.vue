<script setup lang="ts">
import { X, AlertTriangle } from "lucide-vue-next";

defineProps<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  variant?: "default" | "destructive" | "success";
  impact?: string;
}>();

const emit = defineEmits<{ (e: "close"): void; (e: "confirm"): void }>();

const variantClasses: Record<string, string> = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  success: "bg-success text-success-foreground hover:bg-success/90",
};
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div
        v-if="open"
        class="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center"
        @click.self="emit('close')"
      >
        <div class="w-full max-w-md rounded-t-3xl border border-border bg-card p-6 shadow-elevated sm:rounded-3xl">
          <div class="flex items-start justify-between gap-3">
            <h3 class="font-display text-lg font-bold text-foreground">{{ title }}</h3>
            <button
              type="button"
              class="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Close"
              @click="emit('close')"
            >
              <X class="h-5 w-5" />
            </button>
          </div>
          <p class="mt-2 text-sm leading-relaxed text-muted-foreground">{{ description }}</p>

          <div
            v-if="impact"
            class="mt-4 flex items-start gap-2 rounded-xl border border-border bg-muted/60 px-4 py-3"
          >
            <AlertTriangle class="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <p class="text-sm leading-relaxed text-foreground">{{ impact }}</p>
          </div>

          <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              class="h-11 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:h-10"
              @click="emit('close')"
            >
              Cancel
            </button>
            <button
              type="button"
              :class="['h-11 rounded-xl px-5 text-sm font-semibold transition-colors sm:h-10', variantClasses[variant ?? 'default']]"
              @click="emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s ease;
}
.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}
</style>
