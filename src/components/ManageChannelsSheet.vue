<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { Check } from "lucide-vue-next";
import BottomSheet from "@/components/BottomSheet.vue";
import type { Channel, LOB } from "@/services/types";

const props = defineProps<{
  open: boolean;
  lob: LOB | null;
  busy?: boolean;
}>();

const emit = defineEmits<{
  (e: "save", channels: Channel[]): void;
  (e: "opt-out"): void;
  (e: "close"): void;
}>();

const selected = ref<Channel[]>([]);

const hasChanges = computed(() => {
  if (!props.lob) return false;
  const a = [...selected.value].sort().join(",");
  const b = [...props.lob.preferredChannels].sort().join(",");
  return a !== b;
});

watch(
  () => props.open,
  (open) => {
    if (open && props.lob) {
      selected.value = [...props.lob.preferredChannels];
    }
  }
);

/** Channels are mutually exclusive (SMS | Calls | Both); re-tapping clears to opt-out. */
function toggleChannel(ch: Channel) {
  selected.value = selected.value.includes(ch) ? [] : [ch];
}

function handleSave() {
  if (selected.value.length === 0) {
    emit("opt-out");
    return;
  }
  emit("save", selected.value);
}
</script>

<template>
  <BottomSheet
    :open="open"
    title="Manage Channels"
    :description="lob ? `Choose how ${lob.name} can reach you` : undefined"
    @close="emit('close')"
  >
    <div class="overflow-y-auto px-5 pb-4">
      <div v-if="lob" class="flex flex-wrap justify-center gap-2.5">
        <button
          v-for="ch in lob.availableChannels"
          :key="ch"
          :class="[
            'flex items-center gap-2 rounded-full border-2 px-4 py-2.5 transition-all',
            selected.includes(ch)
              ? 'border-chip-active/40 bg-chip-active/5'
              : 'border-border bg-secondary/50',
          ]"
          @click="toggleChannel(ch)"
        >
          <span
            :class="[
              'flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors',
              selected.includes(ch)
                ? 'border-chip-active bg-chip-active'
                : 'border-muted-foreground/30 bg-transparent',
            ]"
          >
            <Check v-if="selected.includes(ch)" class="h-3 w-3 text-white" />
          </span>
          <span
            :class="[
              'text-sm font-semibold',
              selected.includes(ch) ? 'text-chip-active' : 'text-muted-foreground',
            ]"
          >{{ ch }}</span>
        </button>
      </div>
      <p v-if="selected.length === 0" class="mt-4 text-center text-xs text-muted-foreground">
        Deselecting all channels will opt you out of this business line.
      </p>
    </div>
    <template #footer>
      <div class="flex flex-col gap-2">
        <button
          :disabled="busy || !hasChanges"
          class="h-11 w-full rounded-xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors disabled:pointer-events-none disabled:opacity-40"
          @click="handleSave"
        >
          {{ busy ? "Saving…" : selected.length === 0 ? "Continue to Opt-out" : "Save Channels" }}
        </button>
        <button
          class="h-11 w-full rounded-xl text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          :disabled="busy"
          @click="emit('close')"
        >
          Cancel
        </button>
      </div>
    </template>
  </BottomSheet>
</template>
