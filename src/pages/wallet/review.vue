<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref, computed, reactive, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Info, ChevronLeft, CheckCircle2, ArrowRight } from "lucide-vue-next";
import ConsentStatusBadge from "@/components/wallet/ConsentStatusBadge.vue";
import ConsentDetailPanel from "@/components/wallet/ConsentDetailPanel.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import { channelList, consents } from "@/data/walletMock";
import { stagger } from "@/lib/motionPresets";

const route = useRoute();
const items = reactive(consents.map((c) => ({ ...c, channels: { ...c.channels } })));
const selectedId = ref<string | null>(null);

onMounted(() => {
  if (route.query.c) selectedId.value = String(route.query.c);
});

const queue = computed(() => items.filter((c) => c.status === "pending" || c.status === "claimed"));
const selected = computed(() => items.find((c) => c.id === selectedId.value) ?? null);

function whyAppearing(status: string) {
  return status === "claimed"
    ? "Appearing because the enterprise claimed a previously obtained consent."
    : "Appearing because the enterprise sent a new consent request.";
}
</script>

<template>
  <div>
    <WalletPageHeader
      eyebrow="Action needed"
      title="Needs my review"
      subtitle="Review each request on its own — nothing is pre-approved."
    />

    <!-- Guidance banner -->
    <div class="mb-5 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
      <Info class="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
      <p class="text-sm leading-relaxed text-foreground">
        Claimed and migrated consents are never selected or approved in bulk. Review the details
        and evidence for each one before you decide.
      </p>
    </div>

    <div v-if="queue.length === 0" class="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
      <CheckCircle2 class="mx-auto h-8 w-8 text-success" />
      <p class="mt-3 font-display text-sm font-bold text-foreground">You're all caught up</p>
      <p class="mt-1 text-sm text-muted-foreground">You have reviewed all current consent requests and claims.</p>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2">
      <div
        v-for="(c, i) in queue"
        :key="c.id"
        v-motion
        :initial="stagger(i, 50).initial"
        :enter="stagger(i, 50).enter"
        class="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="truncate font-display text-base font-bold text-foreground">{{ c.brand }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ c.enterprise }} · {{ c.lob }}</p>
          </div>
          <ConsentStatusBadge :status="c.status" size="sm" />
        </div>

        <p class="mt-3 text-sm text-foreground">{{ c.purpose }}</p>

        <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <dt class="text-xs text-muted-foreground">Claimed channels</dt>
            <dd class="font-medium text-foreground">
              {{ channelList(c.channels).filter((x) => x.on).map((x) => x.label).join(", ") || "—" }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Acquisition date</dt>
            <dd class="font-medium text-foreground">{{ c.acquiredOn }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Source</dt>
            <dd class="font-medium text-foreground">{{ c.source }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Evidence</dt>
            <dd class="font-medium text-foreground">{{ c.evidenceAvailable ? "Available" : "Not provided" }}</dd>
          </div>
        </dl>

        <p class="mt-3 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
          {{ whyAppearing(c.status) }}
        </p>

        <button
          type="button"
          class="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          @click="selectedId = c.id"
        >
          Review &amp; decide <ArrowRight class="h-4 w-4" />
        </button>
      </div>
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
