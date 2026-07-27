<script setup lang="ts">
import { computed } from "vue";
import WalletIcon from "@/components/wallet/WalletIcon.vue";
import { STATUS_META, type ConsentStatus } from "@/data/walletMock";

const props = withDefaults(
  defineProps<{ status: ConsentStatus; size?: "sm" | "md" }>(),
  { size: "md" }
);

const meta = computed(() => STATUS_META[props.status]);
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 rounded-full border font-semibold',
      meta.tone,
      size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
    ]"
  >
    <WalletIcon :name="meta.icon" :class="size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'" />
    {{ meta.label }}
  </span>
</template>
