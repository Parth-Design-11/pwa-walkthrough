<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; subtitle?: string }>();
</script>

<template>
  <div class="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p
        v-if="eyebrow"
        class="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-primary" />
        {{ eyebrow }}
      </p>
      <h1 class="font-display text-[28px] font-bold leading-none tracking-tight text-foreground">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="mt-2 max-w-xl text-sm text-muted-foreground">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="flex items-center gap-2">
      <slot />
    </div>
  </div>
</template>
