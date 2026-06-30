<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { Check, ShieldCheck, ShieldOff } from "lucide-vue-next";
import type { Channel } from "@/services/types";
import { useRevokeReasons } from "@/composables/useRevokeReasons";
import { scalePop } from "@/lib/motionPresets";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "default" | "destructive" | "success";
    showReasons?: boolean;
    showChannels?: boolean;
    availableChannels?: Channel[];
    busy?: boolean;
  }>(),
  {
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
    variant: "default",
    showReasons: false,
    showChannels: false,
    availableChannels: () => [],
    busy: false,
  }
);

const emit = defineEmits<{
  (e: "confirm", reasonId: string | undefined, channels: Channel[] | undefined): void;
  (e: "cancel"): void;
}>();

const { reasons: revokeReasons } = useRevokeReasons();

const selectedReasonId = ref<string | null>(null);
const selectedChannels = ref<Channel[]>([]);

const reasonOptions = computed(() => revokeReasons.value ?? []);

function defaultChannel(): Channel[] {
  if (props.availableChannels.includes("Both")) return ["Both"];
  return props.availableChannels.length ? [props.availableChannels[0]] : [];
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      selectedReasonId.value = null;
      selectedChannels.value = props.showChannels ? defaultChannel() : [];
    }
  }
);

const canConfirm = computed(() => {
  if (props.busy) return false;
  if (props.showReasons) return selectedReasonId.value !== null;
  if (props.showChannels) return selectedChannels.value.length > 0;
  return true;
});

/** Channels are mutually exclusive (SMS | Calls | Both). */
function selectChannel(ch: Channel) {
  selectedChannels.value = [ch];
}

function handleConfirm() {
  emit(
    "confirm",
    selectedReasonId.value ?? undefined,
    props.showChannels ? selectedChannels.value : undefined
  );
}
</script>

<template>
  <Transition name="dialog-fade">
    <div
      v-if="open"
      class="fixed inset-0 z-[100] flex items-center justify-center p-6"
    >
      <div
        class="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        @click="!busy && emit('cancel')"
      />
      <div
        v-motion
        :initial="scalePop.initial"
        :enter="scalePop.enter"
        class="relative w-full max-w-sm rounded-2xl bg-card p-6 shadow-elevated"
      >
        <!-- Icon header -->
        <div class="mb-4 text-center">
          <div
            :class="[
              'mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full',
              variant === 'destructive'
                ? 'bg-destructive/10'
                : variant === 'success'
                ? 'bg-success/10'
                : 'bg-accent/10',
            ]"
          >
            <ShieldOff v-if="variant === 'destructive'" class="h-7 w-7 text-destructive" />
            <ShieldCheck
              v-else
              :class="['h-7 w-7', variant === 'success' ? 'text-success' : 'text-accent']"
            />
          </div>
          <h3 class="font-display text-lg font-bold text-card-foreground">{{ title }}</h3>
          <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">{{ description }}</p>
        </div>

        <!-- Channel selection (single choice: SMS | Calls | Both) -->
        <div v-if="showChannels" class="mb-2 flex flex-wrap justify-center gap-2.5">
          <button
            v-for="ch in availableChannels"
            :key="ch"
            :class="[
              'flex items-center gap-2 rounded-full border-2 px-4 py-2.5 transition-all',
              selectedChannels.includes(ch)
                ? 'border-chip-active/40 bg-chip-active/5'
                : 'border-border bg-secondary/50',
            ]"
            @click="selectChannel(ch)"
          >
            <span
              :class="[
                'flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors',
                selectedChannels.includes(ch)
                  ? 'border-chip-active bg-chip-active'
                  : 'border-muted-foreground/30 bg-transparent',
              ]"
            >
              <Check v-if="selectedChannels.includes(ch)" class="h-3 w-3 text-white" />
            </span>
            <span
              :class="[
                'text-sm font-semibold',
                selectedChannels.includes(ch) ? 'text-chip-active' : 'text-muted-foreground',
              ]"
            >{{ ch }}</span>
          </button>
        </div>

        <!-- Revoke reasons -->
        <div v-if="showReasons" class="mb-2 space-y-2">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Reason for opting out
          </p>
          <button
            v-for="item in reasonOptions"
            :key="item.id"
            :class="[
              'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] transition-all',
              selectedReasonId === item.id
                ? 'bg-accent/10 font-medium text-accent ring-1 ring-accent/40'
                : 'bg-secondary text-card-foreground hover:bg-secondary/80',
            ]"
            @click="selectedReasonId = item.id"
          >
            <span
              :class="[
                'flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                selectedReasonId === item.id ? 'border-accent bg-accent' : 'border-muted-foreground/30',
              ]"
            >
              <Check v-if="selectedReasonId === item.id" class="h-2.5 w-2.5 text-accent-foreground" />
            </span>
            {{ item.reason }}
          </button>
        </div>

        <!-- Buttons -->
        <div class="mt-4 flex flex-col gap-3">
          <button
            :disabled="!canConfirm"
            :class="[
              'h-11 w-full rounded-xl text-xs font-bold uppercase tracking-wider transition-colors disabled:pointer-events-none disabled:opacity-40',
              variant === 'destructive'
                ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                : variant === 'success'
                ? 'bg-success text-success-foreground'
                : 'bg-primary text-primary-foreground hover:bg-primary/90',
            ]"
            @click="handleConfirm"
          >
            {{ busy ? "Working…" : confirmLabel }}
          </button>
          <button
            class="h-11 w-full rounded-xl text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors"
            :disabled="busy"
            @click="emit('cancel')"
          >
            {{ cancelLabel }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.18s ease;
}
.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}
</style>
