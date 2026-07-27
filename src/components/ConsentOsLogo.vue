<script setup lang="ts">
/** Consent OS aperture mark. `color` maps to the stroke so it works on any surface. */
withDefaults(defineProps<{ class?: string; color?: string }>(), {
  color: "currentColor",
});
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    :stroke="color"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    :class="$props.class"
  >
    <circle cx="12" cy="12" r="9.5" />
    <line x1="12" y1="12" x2="14.4" y2="3.2" />
    <line x1="12" y1="12" x2="20.6" y2="7.2" />
    <line x1="12" y1="12" x2="20.6" y2="16.8" />
    <line x1="12" y1="12" x2="12" y2="21.5" />
    <line x1="12" y1="12" x2="3.4" y2="16.8" />
    <line x1="12" y1="12" x2="3.4" y2="7.2" />
  </svg>
</template>
