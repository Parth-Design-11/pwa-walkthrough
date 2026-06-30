<script setup lang="ts">
import { computed } from "vue";
import BottomSheet from "@/components/BottomSheet.vue";
import AsyncState from "@/components/AsyncState.vue";
import { useLobConsentDetail } from "@/composables/useLobConsentDetail";
import { findLobById } from "@/lib/consentLogic";
import type { Enterprise, ConsentLifecycleAction } from "@/services/types";

const props = defineProps<{
  open: boolean;
  lobId: string | null;
  enterprises: Enterprise[];
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const lobIdRef = computed(() => props.lobId);
const { detail, loading, error, reload } = useLobConsentDetail(lobIdRef);

const lob = computed(() =>
  props.lobId ? findLobById(props.enterprises, props.lobId) : undefined
);

const actionLabels: Record<ConsentLifecycleAction, string> = {
  OPT_IN: "Opted in",
  OPT_OUT: "Opted out",
  CHANNEL_UPDATE: "Channels updated",
};
</script>

<template>
  <BottomSheet
    :open="open"
    :title="lob?.name ?? 'Consent Details'"
    description="Consent lifecycle for this business line"
    max-height="80vh"
    @close="emit('close')"
  >
    <AsyncState
      :loading="loading"
      :error="error"
      :is-empty="!loading && !error && !detail"
      empty-title="No details"
      empty-message="Consent details are not available."
      @retry="reload"
    >
      <div v-if="detail" class="space-y-5 overflow-y-auto px-5 pb-6">
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-border bg-secondary/30 p-3">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Consent request on
            </p>
            <p class="mt-1 text-sm font-semibold text-card-foreground">{{ detail.consentDate }}</p>
          </div>
          <div class="rounded-xl border border-border bg-secondary/30 p-3">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Consent valid till
            </p>
            <p class="mt-1 text-sm font-semibold text-card-foreground">{{ detail.validTill }}</p>
          </div>
        </div>

        <div>
          <p class="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Consent Lifecycle
          </p>
          <div v-if="detail.lifecycle.length === 0" class="py-4 text-center text-sm text-muted-foreground">
            No consent actions recorded yet.
          </div>
          <ol v-else class="space-y-3">
            <li
              v-for="event in detail.lifecycle"
              :key="event.id"
              class="relative rounded-xl border border-border bg-card p-3 pl-4"
            >
              <span
                class="absolute left-0 top-4 h-full w-0.5 -translate-x-px bg-border"
                aria-hidden="true"
              />
              <p class="text-sm font-semibold text-card-foreground">
                {{ actionLabels[event.action] }}
              </p>
              <p class="mt-0.5 text-xs text-muted-foreground">{{ event.date }}</p>
              <p v-if="event.channels?.length" class="mt-1 text-xs text-muted-foreground">
                Channels: {{ event.channels.join(", ") }}
              </p>
              <p v-if="event.reason" class="mt-1 text-xs text-muted-foreground">{{ event.reason }}</p>
            </li>
          </ol>
        </div>
      </div>
    </AsyncState>
  </BottomSheet>
</template>
