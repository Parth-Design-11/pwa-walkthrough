<script setup lang="ts">
withDefaults(
  defineProps<{ class?: string; color?: string }>(),
  { color: "#3B5BFF" }
);

// Six-petal hexagram mark. Petals fade in opacity to suggest depth.
const petals = [
  { d: "M14 0L22 6L14 12V0Z", opacity: 0.95 },
  { d: "M28 8V18L20 15L28 8Z", opacity: 0.85 },
  { d: "M28 24L20 29V20L28 24Z", opacity: 0.75 },
  { d: "M14 32L6 26L14 20V32Z", opacity: 0.95 },
  { d: "M0 24V14L8 17L0 24Z", opacity: 0.85 },
  { d: "M0 8L8 3V12L0 8Z", opacity: 0.75 },
];
</script>

<template>
  <svg
    viewBox="0 0 28 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    :class="$props.class"
  >
    <path
      v-for="(p, i) in petals"
      :key="i"
      :d="p.d"
      :fill="color"
      :opacity="p.opacity"
    />
  </svg>
</template>
