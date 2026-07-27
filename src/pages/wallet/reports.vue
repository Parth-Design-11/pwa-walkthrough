<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref } from "vue";
import { Plus, FileWarning, Scale } from "lucide-vue-next";
import ReportFlowDialog from "@/components/wallet/ReportFlowDialog.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import { reports, complaints } from "@/data/walletMock";
import { stagger } from "@/lib/motionPresets";

const showReport = ref(false);

const reportStatusTone: Record<string, string> = {
  Submitted: "bg-muted text-muted-foreground",
  "Under review": "bg-orange-500/10 text-orange-600",
  "Response received": "bg-primary/10 text-primary",
  Resolved: "bg-success/10 text-success",
  Escalated: "bg-destructive/10 text-destructive",
};

const complaintStages = ["Submitted", "Validated", "Sent for response", "Response received", "User review", "Resolved"];
function stageIndex(status: string) {
  const map: Record<string, number> = {
    Submitted: 0, Validated: 1, "Awaiting response": 2, "Response received": 3, Resolved: 5, Escalated: 5,
  };
  return map[status] ?? 0;
}
</script>

<template>
  <div class="max-w-4xl">
    <WalletPageHeader
      eyebrow="Grievances"
      title="Reports &amp; complaints"
      subtitle="A report flags for review; a complaint is a formal escalation."
    >
      <button type="button" class="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90" @click="showReport = true">
        <Plus class="h-4 w-4" /> New report
      </button>
    </WalletPageHeader>

    <!-- Reports -->
    <section>
      <h2 class="mb-3 flex items-center gap-2 font-display text-base font-bold text-foreground">
        <FileWarning class="h-4 w-4 text-primary" /> Reports
      </h2>
      <div class="space-y-2.5">
        <div
          v-for="(r, i) in reports"
          :key="r.id"
          v-motion
          :initial="stagger(i, 40).initial"
          :enter="stagger(i, 40).enter"
          class="rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-display text-sm font-bold text-foreground">{{ r.enterprise }}</p>
                <span class="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-secondary-foreground">{{ r.kind }}</span>
                <span class="text-xs text-muted-foreground">{{ r.reference }}</span>
              </div>
              <p class="mt-1 text-sm text-foreground">{{ r.reason }}</p>
              <p class="mt-1 text-xs text-muted-foreground">Expected: {{ r.requestedOutcome }} · {{ r.permission }}</p>
            </div>
            <span :class="['flex-shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold', reportStatusTone[r.status]]">{{ r.status }}</span>
          </div>
          <p class="mt-2 text-xs text-muted-foreground">Submitted {{ r.submitted }}</p>
        </div>
      </div>
    </section>

    <!-- Complaints -->
    <section class="mt-8">
      <h2 class="mb-3 flex items-center gap-2 font-display text-base font-bold text-foreground">
        <Scale class="h-4 w-4 text-primary" /> Complaints
      </h2>
      <div class="space-y-4">
        <div v-for="c in complaints" :key="c.id" class="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-display text-sm font-bold text-foreground">{{ c.category }}</p>
              <p class="mt-0.5 text-xs text-muted-foreground">{{ c.enterprise }} · {{ c.reference }} · {{ c.submitted }}</p>
            </div>
            <span class="flex-shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{{ c.status }}</span>
          </div>
          <!-- Workflow -->
          <div class="mt-4 flex items-center gap-1">
            <template v-for="(stage, i) in complaintStages" :key="stage">
              <div class="flex flex-col items-center gap-1">
                <span :class="['h-2.5 w-2.5 rounded-full', i <= stageIndex(c.status) ? 'bg-primary' : 'bg-border']" />
              </div>
              <div v-if="i < complaintStages.length - 1" :class="['h-0.5 flex-1', i < stageIndex(c.status) ? 'bg-primary' : 'bg-border']" />
            </template>
          </div>
          <div class="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
            <span>{{ complaintStages[0] }}</span>
            <span>{{ complaintStages[complaintStages.length - 1] }}</span>
          </div>
        </div>
      </div>
    </section>

    <ReportFlowDialog :open="showReport" @close="showReport = false" />
  </div>
</template>
