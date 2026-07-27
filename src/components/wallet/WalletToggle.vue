<script setup lang="ts">
const props = defineProps<{ modelValue: boolean; label?: string }>();
const emit = defineEmits<{ (e: "update:modelValue", v: boolean): void }>();
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="props.modelValue"
    :aria-label="label"
    :class="[
      'relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors',
      props.modelValue ? 'bg-primary' : 'bg-muted-foreground/30',
    ]"
    @click="emit('update:modelValue', !props.modelValue)"
  >
    <span
      :class="[
        'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
        props.modelValue ? 'translate-x-[22px]' : 'translate-x-0.5',
      ]"
    />
  </button>
</template>
