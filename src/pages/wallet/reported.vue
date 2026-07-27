<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref, computed, reactive } from "vue";
import { Flag, Plus, ChevronLeft, ChevronRight } from "lucide-vue-next";
import ConsentStatusBadge from "@/components/wallet/ConsentStatusBadge.vue";
import ConsentDetailPanel from "@/components/wallet/ConsentDetailPanel.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import ReportFlowDialog from "@/components/wallet/ReportFlowDialog.vue";
import { consents } from "@/data/walletMock";
import { stagger } from "@/lib/motionPresets";

const items = reactive(consents.map((c) => ({ ...c, channels: { ...c.channels } })));
const selectedId = ref<string | null>(null);
const showReport = ref(false);

const reported = computed(() =>
  items.filter((c) => ["reported", "reported_response", "resolved"].includes(c.status))
);
const selected = computed(() => items.find((c) => c.id === selectedId.value) ?? null);

const categories = [
  {
    title: "Report a consent",
    items: [
      "I do not recognise this consent",
      "I did not provide this permission",
      "The enterprise or brand is incorrect",
      "The consent terms are broader than expected",
    ],
  },
  {
    title: "Report communication",
    items: [
      "Communication without consent",
      "Communication after revocation",
      "An unapproved channel was used",
      "Contacted outside my preferred time",
    ],
  },
];
</script>

<template>
  <div>
    <WalletPageHeader
      eyebrow="Under review"
      title="Reported"
      subtitle="Items you flagged. Reporting doesn't imply fault."
    >
      <button
        type="button"
        class="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        @click="showReport = true"
      >
        <Plus class="h-4 w-4" /> New report
      </button>
    </WalletPageHeader>

    <!-- Categories -->
    <div class="mb-6 grid gap-4 sm:grid-cols-2">
      <div v-for="cat in categories" :key="cat.title" class="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <p class="font-display text-sm font-bold text-foreground">{{ cat.title }}</p>
        <ul class="mt-3 space-y-2">
          <li v-for="item in cat.items" :key="item" class="flex items-start gap-2 text-sm text-muted-foreground">
            <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-border" />
            {{ item }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Reported list -->
    <h2 class="mb-3 font-display text-base font-bold text-foreground">Your reported items</h2>
    <div v-if="reported.length === 0" class="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
      <Flag class="mx-auto h-8 w-8 text-muted-foreground" />
      <p class="mt-3 font-display text-sm font-bold text-foreground">You have not reported any consents</p>
    </div>

    <div v-else class="space-y-2.5">
      <button
        v-for="(c, i) in reported"
        :key="c.id"
        v-motion
        :initial="stagger(i, 40).initial"
        :enter="stagger(i, 40).enter"
        type="button"
        class="flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-card"
        @click="selectedId = c.id"
      >
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <p class="truncate font-display text-sm font-bold text-foreground">{{ c.brand }}</p>
            <ConsentStatusBadge :status="c.status" size="sm" />
          </div>
          <p class="mt-0.5 truncate text-xs text-muted-foreground">{{ c.enterprise }}</p>
          <p v-if="c.reason" class="mt-1 truncate text-xs text-muted-foreground">Reason: {{ c.reason }}</p>
        </div>
        <ChevronRight class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
      </button>
    </div>

    <!-- Detail slide-over -->
    <Transition name="slideover">
      <div v-if="selected" class="fixed inset-0 z-50">
        <div class="absolute inset-0 bg-foreground/40 backdrop-blur-sm" @click="selectedId = null" />
        <div class="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-elevated">
          <button
            type="button"
            class="flex items-center gap-1.5 border-b border-border px-4 py-3 text-sm font-semibold text-foreground"
            @click="selectedId = null"
          >
            <ChevronLeft class="h-4 w-4" /> Back
          </button>
          <div class="min-h-0 flex-1">
            <ConsentDetailPanel :consent="selected" />
          </div>
        </div>
      </div>
    </Transition>

    <ReportFlowDialog :open="showReport" @close="showReport = false" />
  </div>
</template>

<style scoped>
.slideover-enter-active,
.slideover-leave-active {
  transition: opacity 0.2s ease;
}
.slideover-enter-from,
.slideover-leave-to {
  opacity: 0;
}
</style>
