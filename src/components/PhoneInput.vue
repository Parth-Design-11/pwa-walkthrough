<script setup lang="ts">
import { computed } from "vue";
import { isValidIndianPhone } from "@/lib/phoneUtils";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    error?: boolean;
    disabled?: boolean;
    autofocus?: boolean;
  }>(),
  {
    error: false,
    disabled: false,
    autofocus: false,
  }
);

const emit = defineEmits<{
  (e: "submit"): void;
}>();

const validationMessage = computed(() => {
  if (!model.value) return "";
  if (model.value.length < 10) return "Enter all 10 digits";
  if (!/^[6-9]/.test(model.value)) return "Number must start with 6, 7, 8, or 9";
  if (!isValidIndianPhone(model.value)) return "Please enter a valid mobile number";
  return "";
});

const isValid = computed(() => isValidIndianPhone(model.value));

function onInput(e: Event) {
  const input = e.target as HTMLInputElement;
  const digits = input.value.replace(/\D/g, "").slice(0, 10);
  model.value = digits;
  input.value = digits;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Enter" && isValid.value) {
    emit("submit");
  }
}
</script>

<template>
  <div class="space-y-1.5">
    <div
      :class="[
        'flex h-12 items-center overflow-hidden rounded-xl border bg-card transition-colors',
        error || (model && validationMessage)
          ? 'border-destructive/50 ring-1 ring-destructive/20'
          : 'border-border focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20',
        disabled && 'opacity-50',
      ]"
    >
      <span
        class="flex h-full flex-shrink-0 items-center border-r border-border bg-muted/50 px-4 text-sm font-semibold text-muted-foreground"
        aria-hidden="true"
      >
        +91
      </span>
      <input
        :value="model"
        type="tel"
        inputmode="numeric"
        pattern="[0-9]*"
        maxlength="10"
        placeholder="10-digit mobile number"
        :disabled="disabled"
        :autofocus="autofocus"
        class="h-full flex-1 bg-transparent px-4 text-sm font-medium text-card-foreground outline-none placeholder:text-muted-foreground"
        aria-label="Mobile number"
        @input="onInput"
        @keydown="onKeydown"
      />
    </div>
    <p
      v-if="error || (model && validationMessage)"
      class="text-xs font-medium text-destructive"
      role="alert"
    >
      {{ validationMessage || "Invalid mobile number" }}
    </p>
  </div>
</template>
