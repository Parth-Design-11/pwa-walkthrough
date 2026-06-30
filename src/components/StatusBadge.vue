<script setup lang="ts">
import { computed } from "vue";
import type { ConsentStatus } from "@/services/types";

const props = defineProps<{ status: ConsentStatus; label?: string }>();

const config: Record<ConsentStatus, { className: string; icon: string; defaultLabel: string }> = {
  active: { className: "status-active", icon: "●", defaultLabel: "Opted-in" },
  pending: { className: "status-pending", icon: "⏳", defaultLabel: "Pending" },
  expiring: { className: "status-expiring", icon: "⚠", defaultLabel: "Expiring" },
  revoked: { className: "status-revoked", icon: "✕", defaultLabel: "Opted-out" },
};

const c = computed(() => config[props.status]);
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold',
      c.className,
    ]"
  >
    <span>{{ c.icon }}</span>
    {{ label || c.defaultLabel }}
  </span>
</template>
