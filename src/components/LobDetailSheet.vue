<script setup lang="ts">
import { computed } from "vue";
import BottomSheet from "@/components/BottomSheet.vue";
import AsyncState from "@/components/AsyncState.vue";
import { Button } from "@/components/ui/button";
import { useLobConsentDetail } from "@/composables/useLobConsentDetail";
import { findLobContext, resolveLobApiStatus } from "@/lib/consentLogic";
import type { Enterprise, ConsentLifecycleEvent } from "@/services/types";

const props = defineProps<{
  open: boolean;
  lobId: string | null;
  enterprises: Enterprise[];
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "opt-in", lobId: string): void;
  (e: "opt-out", lobId: string): void;
}>();

const lobIdRef = computed(() => props.lobId);
const { detail, loading, error, reload } = useLobConsentDetail(lobIdRef);

const context = computed(() =>
  props.lobId ? findLobContext(props.enterprises, props.lobId) : undefined
);

const lob = computed(() => context.value?.lob);
const brand = computed(() => context.value?.brand);
const enterprise = computed(() => context.value?.enterprise);

const isPending = computed(
  () => !!lob.value && resolveLobApiStatus(lob.value) === "pending"
);

const statusBadge = computed(() => {
  if (!lob.value) return { label: "", className: "" };
  const status = resolveLobApiStatus(lob.value);
  if (status === "active") {
    return {
      label: lob.value.statusLabel?.toUpperCase() || "OPTED IN",
      className: "bg-green-500/10 text-green-600",
    };
  }
  if (status === "revoked") {
    return {
      label: lob.value.statusLabel?.toUpperCase() || "OPTED OUT",
      className: "status-revoked",
    };
  }
  return {
    label: lob.value.statusLabel?.toUpperCase() || "PENDING",
    className: "bg-primary/10 text-primary",
  };
});

type TimelineState = "complete" | "pending" | "success" | "destructive";

interface TimelineStep {
  title: string;
  subtitle: string;
  dateLabel: string;
  state: TimelineState;
}

function lifecycleActionTitle(action: ConsentLifecycleEvent["action"]): string {
  switch (action) {
    case "OPT_IN":
      return "Opted in";
    case "OPT_OUT":
      return "Opted out";
    case "CHANNEL_UPDATE":
      return "Channels updated";
    default:
      return "Preference changed";
  }
}

function lifecycleStepState(
  action: ConsentLifecycleEvent["action"]
): TimelineState {
  if (action === "OPT_IN") return "success";
  if (action === "OPT_OUT") return "destructive";
  if (action === "CHANNEL_UPDATE") return "complete";
  return "complete";
}

function formatTimelineDate(date: string): string {
  const parts = date.split("•");
  return parts[0]?.trim() || date;
}

const timelineSteps = computed((): TimelineStep[] => {
  if (!lob.value || !detail.value) return [];

  const events = [...detail.value.lifecycle].reverse();

  if (events.length > 0) {
    return events.map((event) => ({
      title: lifecycleActionTitle(event.action),
      subtitle: event.description || "",
      dateLabel: formatTimelineDate(event.date),
      state: lifecycleStepState(event.action),
    }));
  }

  if (isPending.value) {
    return [
      {
        title: "Your decision",
        subtitle: "Opt in to allow communication, or opt out to decline.",
        dateLabel: detail.value.consentDate || "—",
        state: "pending",
      },
    ];
  }

  return [
    {
      title: "Consent requested",
      subtitle: "Awaiting consent history from the API.",
      dateLabel: detail.value.consentDate || "—",
      state: "complete",
    },
  ];
});

const summaryRows = computed(() => {
  if (!detail.value) return [];
  return [
    { label: "Consent Requested On", value: detail.value.consentDate },
    { label: "Consent Valid Till", value: detail.value.validTill },
  ];
});

function circleClass(state: TimelineState): string {
  switch (state) {
    case "complete":
      return "border-foreground bg-card";
    case "pending":
      return "border-orange-500 bg-card";
    case "success":
      return "border-green-600 bg-green-600";
    case "destructive":
      return "border-destructive bg-destructive";
  }
}

function dateClass(state: TimelineState): string {
  if (state === "pending") return "text-orange-500";
  if (state === "destructive") return "text-destructive";
  return "text-muted-foreground";
}

function onOptIn() {
  if (props.lobId) emit("opt-in", props.lobId);
}

function onOptOut() {
  if (props.lobId) emit("opt-out", props.lobId);
}
</script>

<template>
  <BottomSheet
    :open="open"
    headerless
    max-height="85vh"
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
      <div v-if="detail && lob" class="flex min-h-0 flex-1 flex-col">
        <div class="overflow-y-auto px-5 pb-4 pt-1">
          <!-- Header -->
          <div class="mb-5 flex gap-3 pr-8">
            <img
              v-if="lob.logo || brand?.logo"
              :src="lob.logo || brand?.logo"
              :alt="lob.name"
              class="h-11 w-11 flex-shrink-0 rounded-xl border border-border bg-background object-contain p-1.5"
            />
            <div class="min-w-0 flex-1">
              <h2 class="font-display text-lg font-bold leading-tight text-card-foreground">
                {{ lob.name }}
              </h2>
              <p class="mt-0.5 text-sm text-muted-foreground">
                {{ brand?.name }} · {{ enterprise?.name }}
              </p>
              <span
                v-if="statusBadge.label"
                class="mt-2 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                :class="statusBadge.className"
              >
                {{ statusBadge.label }}
              </span>
            </div>
          </div>

          <!-- Summary -->
          <div class="mb-5 rounded-xl bg-muted/50 px-4 py-3">
            <div
              v-for="(row, i) in summaryRows"
              :key="row.label"
              :class="[
                'flex items-center justify-between gap-4 py-2 text-sm',
                i < summaryRows.length - 1 && 'border-b border-border/60',
              ]"
            >
              <span class="text-muted-foreground">{{ row.label }}</span>
              <span
                :class="[
                  'text-right font-medium',
                  row.label === 'Consent Valid Till' && isPending
                    ? 'text-muted-foreground'
                    : 'text-card-foreground',
                ]"
              >
                {{ row.value }}
              </span>
            </div>
          </div>

          <!-- Lifecycle -->
          <div class="rounded-xl border border-border bg-card p-4">
            <h3 class="mb-4 font-display text-sm font-bold text-card-foreground">
              Consent lifecycle
            </h3>
            <ol class="space-y-0">
              <li
                v-for="(step, index) in timelineSteps"
                :key="step.title"
                class="relative flex gap-3 pb-5 last:pb-0"
              >
                <div class="flex flex-col items-center">
                  <span
                    class="mt-0.5 h-3.5 w-3.5 flex-shrink-0 rounded-full border-2"
                    :class="circleClass(step.state)"
                    aria-hidden="true"
                  />
                  <span
                    v-if="index < timelineSteps.length - 1"
                    class="mt-1 w-px flex-1 bg-border"
                    aria-hidden="true"
                  />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-start justify-between gap-3">
                    <p class="text-sm font-semibold text-card-foreground">
                      {{ step.title }}
                    </p>
                    <span
                      class="shrink-0 text-xs font-medium tabular-nums"
                      :class="dateClass(step.state)"
                    >
                      {{ step.dateLabel }}
                    </span>
                  </div>
                  <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {{ step.subtitle }}
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex-shrink-0 border-t border-border px-5 py-4">
          <div v-if="isPending" class="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              class="h-12 rounded-xl border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
              @click="onOptOut"
            >
              Opt Out
            </Button>
            <Button
              class="h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90"
              @click="onOptIn"
            >
              Opt In
            </Button>
          </div>
          <Button
            v-else-if="lob.consentEnabled"
            variant="outline"
            class="h-12 w-full rounded-xl border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
            @click="onOptOut"
          >
            Opt Out
          </Button>
          <Button
            v-else
            class="h-12 w-full rounded-xl bg-foreground text-background hover:bg-foreground/90"
            @click="onOptIn"
          >
            Opt In
          </Button>
        </div>
      </div>
    </AsyncState>
  </BottomSheet>
</template>
