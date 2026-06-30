<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { ChevronDown, MoreHorizontal, ShieldOff, Info } from "lucide-vue-next";
import type { Brand } from "@/services/types";
import { isBrandFullyOptedOut } from "@/lib/consentLogic";

const props = defineProps<{ brand: Brand }>();
const emit = defineEmits<{
  (e: "toggle-lob", lobId: string): void;
  (e: "manage-channels", lobId: string): void;
  (e: "view-lob-detail", lobId: string): void;
  (e: "revoke-brand", brandId: string): void;
}>();

const expanded = ref(true);
const showActions = ref(false);
const actionsRef = ref<HTMLElement | null>(null);

const activeLobs = computed(
  () => props.brand.lobs.filter((l) => l.consentEnabled).length
);

const brandFullyOptedOut = computed(() => isBrandFullyOptedOut(props.brand));

function handleClickOutside(e: MouseEvent) {
  if (actionsRef.value && !actionsRef.value.contains(e.target as Node)) {
    showActions.value = false;
  }
}
onMounted(() => document.addEventListener("mousedown", handleClickOutside));
onBeforeUnmount(() =>
  document.removeEventListener("mousedown", handleClickOutside)
);
</script>

<template>
  <div class="overflow-visible rounded-2xl border border-border/40 bg-card shadow-card">
    <!-- Brand header -->
    <div
      :class="[
        'flex cursor-pointer items-center gap-3 rounded-t-2xl bg-muted/40 p-3',
        !expanded && 'rounded-b-2xl',
      ]"
      @click="expanded = !expanded"
    >
      <img
        :src="brand.logo"
        :alt="brand.name"
        class="h-12 w-12 flex-shrink-0 rounded-xl border border-border bg-background object-contain p-2"
      />
      <div class="my-px min-w-0 flex-1 space-y-0">
        <div class="flex items-center gap-1.5">
          <p class="font-display text-sm font-bold text-foreground">{{ brand.name }}</p>
          <ChevronDown
            :class="[
              'h-3.5 w-3.5 text-muted-foreground transition-transform duration-200',
              expanded && 'rotate-180',
            ]"
          />
        </div>
        <span class="text-[10px] font-medium text-muted-foreground">
          {{ activeLobs }}/{{ brand.lobs.length }} opted-in
        </span>
      </div>
      <div ref="actionsRef" class="relative">
        <button
          class="rounded-xl p-2 transition-colors hover:bg-muted"
          aria-label="Brand actions"
          @click.stop="showActions = !showActions"
        >
          <MoreHorizontal class="h-4 w-4 text-muted-foreground" />
        </button>
        <div
          v-if="showActions"
          class="absolute right-0 top-full z-50 mt-1 min-w-[160px] overflow-hidden rounded-xl border border-border bg-card shadow-elevated"
        >
          <button
            v-if="!brandFullyOptedOut"
            class="flex w-full items-center gap-2 px-4 py-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
            @click="emit('revoke-brand', brand.id); showActions = false"
          >
            <ShieldOff class="h-3.5 w-3.5" /> Opt-out all
          </button>
          <p
            v-else
            class="px-4 py-2.5 text-xs text-muted-foreground"
          >
            All lines opted out
          </p>
        </div>
      </div>
    </div>

    <!-- LOB list -->
    <Transition
      enter-active-class="overflow-hidden transition-all duration-300 ease-out"
      leave-active-class="overflow-hidden transition-all duration-200 ease-in"
      enter-from-class="max-h-0 opacity-0"
      enter-to-class="max-h-[3000px] opacity-100"
      leave-from-class="max-h-[3000px] opacity-100"
      leave-to-class="max-h-0 opacity-0"
    >
      <div v-if="expanded" class="px-4 pb-3 pt-3">
      <div
        v-for="(lob, i) in brand.lobs"
        :key="lob.id"
        class="relative flex gap-3"
      >
        <div class="flex flex-col items-center pt-2">
          <div class="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-muted-foreground/40" />
          <div
            :class="[
              'mt-1 w-px bg-border/50',
              i === brand.lobs.length - 1 ? 'h-4' : 'flex-1',
            ]"
          />
        </div>
        <div
          :class="[
            'min-w-0 flex-1',
            i !== brand.lobs.length - 1 ? 'mb-3 border-b border-border pb-5' : 'pb-2',
          ]"
        >
          <div class="flex items-center justify-between gap-2">
            <button
              class="flex min-w-0 flex-1 items-center gap-1.5 text-left"
              @click="emit('view-lob-detail', lob.id)"
            >
              <span class="truncate font-display text-base font-semibold leading-tight text-card-foreground">
                {{ lob.name }}
              </span>
              <Info class="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
            </button>
            <button
              :class="[
                'relative h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200',
                lob.consentEnabled ? 'bg-green-500' : 'bg-muted',
              ]"
              :aria-label="lob.consentEnabled ? 'Opt-out of consent' : 'Opt-in to consent'"
              @click="emit('toggle-lob', lob.id)"
            >
              <span
                :class="[
                  'absolute top-0.5 h-5 w-5 rounded-full bg-card shadow-card transition-all duration-300 ease-bounce-out',
                  lob.consentEnabled ? 'left-[20px]' : 'left-0.5',
                ]"
              />
            </button>
          </div>

          <Transition
            enter-active-class="transition-all duration-300 ease-out"
            leave-active-class="transition-all duration-200 ease-in"
            enter-from-class="opacity-0 -translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-1"
          >
            <div v-if="lob.consentEnabled" class="mt-2 flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1">
                <p class="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Preferred Channels
                </p>
                <div v-if="lob.preferredChannels.length > 0" class="flex flex-wrap gap-1">
                  <span
                    v-for="ch in lob.preferredChannels"
                    :key="ch"
                    class="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
                  >{{ ch }}</span>
                </div>
                <p v-else class="text-[11px] text-muted-foreground">No channels selected</p>
              </div>
              <button
                class="flex-shrink-0 rounded-lg border border-border px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-secondary"
                @click="emit('manage-channels', lob.id)"
              >
                Manage
              </button>
            </div>
            <div v-if="lob.perks.length > 0">
              <p class="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Consent Benefits
              </p>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="perk in lob.perks"
                  :key="perk"
                  class="rounded-full bg-secondary/60 px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
                >{{ perk }}</span>
              </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
      </div>
    </Transition>
  </div>
</template>
