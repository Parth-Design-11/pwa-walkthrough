<script setup lang="ts">
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  type ComponentPublicInstance,
} from "vue";

const props = withDefaults(
  defineProps<{
    length?: number;
    autofocus?: boolean;
    variant?: "light" | "onHero";
    error?: boolean;
  }>(),
  { length: 6, autofocus: false, variant: "light", error: false }
);

const emit = defineEmits<{ (e: "complete", value: string): void }>();

const digits = ref<string[]>(Array.from({ length: props.length }, () => ""));
const inputs = ref<(HTMLInputElement | null)[]>([]);

const model = defineModel<string>({ default: "" });

const filled = computed(() => digits.value.every((d) => d !== ""));

watch(
  digits,
  (val) => {
    const joined = val.join("");
    model.value = joined;
    if (val.every((d) => d !== "")) emit("complete", joined);
  },
  { deep: true }
);

function setInput(el: Element | ComponentPublicInstance | null, i: number) {
  inputs.value[i] = el as HTMLInputElement | null;
}

function onInput(idx: number, e: Event) {
  const value = (e.target as HTMLInputElement).value;
  if (!/^\d*$/.test(value)) {
    digits.value[idx] = "";
    return;
  }
  digits.value[idx] = value.slice(-1);
  if (value && idx < props.length - 1) inputs.value[idx + 1]?.focus();
  if (value && idx === props.length - 1) inputs.value[idx]?.blur();
}

function onKeydown(idx: number, e: KeyboardEvent) {
  if (e.key === "Backspace" && !digits.value[idx] && idx > 0) {
    inputs.value[idx - 1]?.focus();
  }
}

onMounted(() => {
  if (props.autofocus) nextTick(() => inputs.value[0]?.focus());
});

defineExpose({ filled });
</script>

<template>
  <div class="flex justify-center gap-2.5">
    <input
      v-for="(digit, i) in digits"
      :key="i"
      :ref="(el) => setInput(el, i)"
      type="tel"
      inputmode="numeric"
      maxlength="1"
      :value="digit"
      :class="
        variant === 'onHero'
          ? [
              'h-10 w-9 rounded-lg border bg-primary-foreground/10 text-center text-sm font-bold tabular-nums outline-none transition-colors focus:border-primary-foreground focus:ring-1 focus:ring-primary-foreground/30',
              error
                ? 'border-destructive text-destructive focus:border-destructive focus:ring-destructive/30'
                : digit
                  ? 'border-primary-foreground/50 text-primary-foreground'
                  : 'border-primary-foreground/20 text-primary-foreground/60',
            ]
          : [
              'h-12 w-10 rounded-xl border-2 bg-card text-center font-display text-lg font-bold tabular-nums shadow-card outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20',
              error
                ? 'border-destructive text-destructive focus:border-destructive focus:ring-destructive/20'
                : digit
                  ? 'border-primary text-card-foreground'
                  : 'border-border text-muted-foreground',
            ]
      "
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
    />
  </div>
</template>
