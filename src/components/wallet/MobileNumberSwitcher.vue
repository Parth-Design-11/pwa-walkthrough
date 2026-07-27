<script setup lang="ts">
import { ref, onBeforeUnmount } from "vue";
import { ChevronDown, Check, Smartphone, BadgeCheck } from "lucide-vue-next";
import { useWalletContext } from "@/composables/useWalletContext";

const { numbers, activeNumber, activeNumberId, setActiveNumber } = useWalletContext();

const open = ref(false);
const root = ref<HTMLElement | null>(null);

function choose(id: string) {
  setActiveNumber(id);
  open.value = false;
}

function onDocClick(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false;
}
if (typeof document !== "undefined") {
  document.addEventListener("click", onDocClick);
  onBeforeUnmount(() => document.removeEventListener("click", onDocClick));
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left transition-colors hover:bg-muted"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
        <Smartphone class="h-4 w-4 text-primary" />
      </span>
      <span class="leading-tight">
        <span class="flex items-center gap-1 text-sm font-semibold text-foreground">
          +91 {{ activeNumber.masked }}
          <BadgeCheck v-if="activeNumber.verified" class="h-3.5 w-3.5 text-success" />
        </span>
        <span class="text-[11px] text-muted-foreground">{{ activeNumber.label }} · {{ activeNumber.active }} active</span>
      </span>
      <ChevronDown class="ml-1 h-4 w-4 text-muted-foreground" />
    </button>

    <div
      v-if="open"
      class="absolute left-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-border bg-popover shadow-elevated"
    >
      <p class="border-b border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Your numbers
      </p>
      <button
        v-for="num in numbers"
        :key="num.id"
        type="button"
        class="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted"
        @click="choose(num.id)"
      >
        <span class="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Smartphone class="h-4 w-4 text-primary" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            +91 {{ num.masked }}
            <BadgeCheck v-if="num.verified" class="h-3.5 w-3.5 text-success" />
          </span>
          <span class="mt-0.5 flex flex-wrap gap-x-3 text-[11px] text-muted-foreground">
            <span>{{ num.label }}</span>
            <span>{{ num.active }} active</span>
            <span v-if="num.pendingReview">{{ num.pendingReview }} to review</span>
            <span v-if="num.openReports">{{ num.openReports }} reports</span>
          </span>
        </span>
        <Check v-if="num.id === activeNumberId" class="mt-1 h-4 w-4 flex-shrink-0 text-primary" />
      </button>
    </div>
  </div>
</template>
