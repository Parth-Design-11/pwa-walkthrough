<script setup lang="ts">
import { AlertCircle, Inbox } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Renders the standard loading / error / empty / data states for any data fetch.
 * Pass `loading`, `error`, and `isEmpty`; provide the populated UI in the default
 * slot. Override any state with the named slots (#loading, #empty, #error).
 */
withDefaults(
  defineProps<{
    loading: boolean;
    error: string | null;
    isEmpty?: boolean;
    emptyTitle?: string;
    emptyMessage?: string;
    skeletonRows?: number;
  }>(),
  {
    isEmpty: false,
    emptyTitle: "Nothing here yet",
    emptyMessage: "There's nothing to show right now.",
    skeletonRows: 4,
  }
);

const emit = defineEmits<{ (e: "retry"): void }>();
</script>

<template>
  <!-- Loading -->
  <div v-if="loading" data-testid="state-loading">
    <slot name="loading">
      <div class="space-y-2.5">
        <div
          v-for="n in skeletonRows"
          :key="n"
          class="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-card"
        >
          <Skeleton class="h-10 w-10 rounded-xl" />
          <div class="flex-1 space-y-2 py-1">
            <Skeleton class="h-3.5 w-2/3" />
            <Skeleton class="h-3 w-full" />
            <Skeleton class="h-2.5 w-16" />
          </div>
        </div>
      </div>
    </slot>
  </div>

  <!-- Error -->
  <div v-else-if="error" data-testid="state-error">
    <slot name="error" :error="error" :retry="() => emit('retry')">
      <div
        class="flex flex-col items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-10 text-center"
      >
        <div class="rounded-full bg-destructive/10 p-3">
          <AlertCircle class="h-6 w-6 text-destructive" />
        </div>
        <div>
          <p class="font-display font-semibold text-card-foreground">
            Couldn't load this
          </p>
          <p class="mt-1 text-sm text-muted-foreground">{{ error }}</p>
        </div>
        <Button variant="outline" size="sm" @click="emit('retry')">
          Retry
        </Button>
      </div>
    </slot>
  </div>

  <!-- Empty -->
  <div v-else-if="isEmpty" data-testid="state-empty">
    <slot name="empty">
      <div
        class="flex flex-col items-center gap-3 rounded-2xl border border-border/60 bg-card px-6 py-12 text-center"
      >
        <div class="rounded-full bg-muted p-3">
          <Inbox class="h-6 w-6 text-muted-foreground" />
        </div>
        <div>
          <p class="font-display font-semibold text-card-foreground">
            {{ emptyTitle }}
          </p>
          <p class="mt-1 text-sm text-muted-foreground">{{ emptyMessage }}</p>
        </div>
      </div>
    </slot>
  </div>

  <!-- Success -->
  <div v-else data-testid="state-success">
    <slot />
  </div>
</template>
