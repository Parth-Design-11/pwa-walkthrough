<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref, computed } from "vue";
import { toast } from "vue-sonner";
import { Search, Download, ChevronDown } from "lucide-vue-next";
import WalletIcon from "@/components/wallet/WalletIcon.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import { activityLedger } from "@/data/walletMock";

const search = ref("");
const actorFilter = ref<string>("All");
const expanded = ref<string | null>(null);

const actors = ["All", "You", "Enterprise", "Platform", "ChatGPT"];

const filtered = computed(() =>
  activityLedger.filter((e) => {
    if (actorFilter.value !== "All" && e.actor !== actorFilter.value) return false;
    if (search.value) {
      const hay = `${e.action} ${e.enterprise} ${e.brand} ${e.lob} ${e.reference}`.toLowerCase();
      if (!hay.includes(search.value.toLowerCase())) return false;
    }
    return true;
  })
);
</script>

<template>
  <div class="max-w-4xl">
    <WalletPageHeader eyebrow="Ledger" title="Activity">
      <button
        type="button"
        class="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
        @click="toast.success('Export generated · export-ledger.csv')"
      >
        <Download class="h-4 w-4" /> Export
      </button>
    </WalletPageHeader>

    <!-- Controls -->
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div class="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3">
        <Search class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
        <input v-model="search" placeholder="Search activity" class="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
      </div>
      <div class="flex gap-1.5 overflow-x-auto scrollbar-hide">
        <button
          v-for="a in actors"
          :key="a"
          type="button"
          :class="['flex-shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors', actorFilter === a ? 'bg-foreground text-background' : 'border border-border bg-card text-muted-foreground hover:text-foreground']"
          @click="actorFilter = a"
        >
          {{ a }}
        </button>
      </div>
    </div>

    <!-- Timeline -->
    <div class="rounded-2xl border border-border bg-card shadow-card">
      <div v-for="(e, i) in filtered" :key="e.id" :class="['px-4', i < filtered.length - 1 ? 'border-b border-border/60' : '']">
        <button type="button" class="flex w-full items-center gap-3 py-4 text-left" @click="expanded = expanded === e.id ? null : e.id">
          <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
            <WalletIcon :name="e.icon" :class="['h-4 w-4', e.tone]" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold text-foreground">
              <span :class="e.tone">{{ e.action }}</span> · {{ e.brand }}
            </p>
            <p class="truncate text-xs text-muted-foreground">{{ e.enterprise }} · {{ e.date }} at {{ e.time }} · {{ e.actor }}</p>
          </div>
          <ChevronDown :class="['h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform', expanded === e.id ? 'rotate-180' : '']" />
        </button>
        <div v-if="expanded === e.id" class="pb-4 pl-12">
          <dl class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            <div><dt class="text-xs text-muted-foreground">Previous state</dt><dd class="font-medium text-foreground">{{ e.previous }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">New state</dt><dd class="font-medium text-foreground">{{ e.next }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Channel</dt><dd class="font-medium text-foreground">{{ e.channel }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Line of business</dt><dd class="font-medium text-foreground">{{ e.lob }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Actor</dt><dd class="font-medium text-foreground">{{ e.actor }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Reference</dt><dd class="font-medium text-foreground">{{ e.reference }}</dd></div>
          </dl>
          <button type="button" class="mt-3 text-xs font-semibold text-primary hover:underline" @click="toast.success('Receipt downloaded')">
            Download receipt
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
