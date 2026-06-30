<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { ArrowLeft, Clock, CheckCircle2, XCircle } from "lucide-vue-next";
import { useComplaints } from "@/composables/useComplaints";
import { isUseMock } from "@/services/mockConfig";
import AsyncState from "@/components/AsyncState.vue";
import type { ComplaintStatus } from "@/services/types";

const router = useRouter();
const { complaints, loading, error, reload } = useComplaints();

const isEmpty = computed(
  () => !loading.value && !error.value && (complaints.value?.length ?? 0) === 0
);

const emptyTitle = computed(() =>
  isUseMock() ? "No complaints raised yet" : "Complaints are not available yet"
);
const emptyMessage = computed(() =>
  isUseMock()
    ? "Complaints you submit will be tracked here."
    : "Complaint history is not supported in this build yet."
);

const statusConfig: Record<
  ComplaintStatus,
  { label: string; icon: typeof Clock; color: string; bg: string }
> = {
  under_review: { label: "Under Review", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
  resolved: { label: "Resolved", icon: CheckCircle2, color: "text-accent", bg: "bg-accent/10" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-destructive", bg: "bg-destructive/10" },
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/complaint");
}
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <div class="hero-gradient rounded-b-3xl px-5 pb-6 pt-8 text-primary-foreground">
      <div class="flex items-center gap-3">
        <button
          class="rounded-xl bg-primary-foreground/15 p-2 transition-colors hover:bg-primary-foreground/25"
          aria-label="Go back"
          @click="goBack"
        >
          <ArrowLeft class="h-4 w-4" />
        </button>
        <div>
          <h1 class="font-display text-xl font-bold">Complaint History</h1>
          <p class="mt-0.5 text-xs text-primary-foreground/70">Track your submitted complaints</p>
        </div>
      </div>
    </div>

    <div class="mt-6 space-y-3 px-5">
      <AsyncState
        :loading="loading"
        :error="error"
        :is-empty="isEmpty"
        :empty-title="emptyTitle"
        :empty-message="emptyMessage"
        @retry="reload"
      >
        <div
          v-for="complaint in complaints"
          :key="complaint.id"
          class="rounded-xl border border-border bg-card p-4 shadow-card"
        >
          <div class="mb-2 flex items-start justify-between">
            <div>
              <p class="font-mono text-[10px] text-muted-foreground">{{ complaint.id }}</p>
              <p class="mt-0.5 text-sm font-semibold text-card-foreground">{{ complaint.mode }}</p>
            </div>
            <span
              :class="[
                'flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                statusConfig[complaint.status].color,
                statusConfig[complaint.status].bg,
              ]"
            >
              <component :is="statusConfig[complaint.status].icon" class="h-3 w-3" />
              {{ statusConfig[complaint.status].label }}
            </span>
          </div>
          <p class="line-clamp-2 text-xs text-muted-foreground">{{ complaint.description }}</p>
          <p class="mt-2 text-[10px] text-muted-foreground/60">{{ formatDate(complaint.date) }}</p>
        </div>
      </AsyncState>
    </div>
  </div>
</template>
