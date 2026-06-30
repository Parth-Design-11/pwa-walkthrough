<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { cn } from "@/lib/utils";

const props = defineProps<{
  src?: string;
  name: string;
  class?: string;
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => {
    failed.value = false;
  }
);

const showImage = computed(() => !!props.src && !failed.value);

const initials = computed(() =>
  props.name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
);
</script>

<template>
  <div
    :class="
      cn(
        'flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary',
        props.class
      )
    "
  >
    <img
      v-if="showImage"
      :src="src"
      :alt="name"
      class="h-full w-full object-cover p-1"
      @error="failed = true"
    />
    <span v-else class="text-xs font-semibold text-muted-foreground">
      {{ initials }}
    </span>
  </div>
</template>
