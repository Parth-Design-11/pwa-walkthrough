<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref, computed } from "vue";
import { Search, Compass, Sparkles, Check } from "lucide-vue-next";
import ConsentActionDialog from "@/components/wallet/ConsentActionDialog.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import { discoverBrands, type DiscoverBrand } from "@/data/walletMock";
import { toast } from "vue-sonner";
import { stagger } from "@/lib/motionPresets";

const search = ref("");
const selected = ref<DiscoverBrand | null>(null);

const filtered = computed(() =>
  discoverBrands.filter((b) => {
    if (!search.value) return true;
    const hay = `${b.enterprise} ${b.brand} ${b.lob} ${b.purpose} ${b.industry}`.toLowerCase();
    return hay.includes(search.value.toLowerCase());
  })
);

function optIn() {
  const name = selected.value?.brand;
  selected.value = null;
  toast.success(`New consent created for ${name} · receipt RCP-9940`);
}
</script>

<template>
  <div>
    <WalletPageHeader
      eyebrow="Opt in"
      title="Discover"
      subtitle="Brands you may voluntarily choose to hear from."
    />

    <!-- Separation notice -->
    <div class="mb-5 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
      <Compass class="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
      <p class="text-sm leading-relaxed text-foreground">
        These enterprises do not appear in your Consent Wallet unless you choose to create a new
        consent. This is separate from My Consents.
      </p>
    </div>

    <!-- Distinct discover search -->
    <div class="mb-5 flex items-center gap-2 rounded-xl border border-border bg-card px-3">
      <Search class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
      <input v-model="search" placeholder="Search brands to hear from" class="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="(b, i) in filtered"
        :key="b.id"
        v-motion
        :initial="stagger(i, 50).initial"
        :enter="stagger(i, 50).enter"
        class="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="font-display text-base font-bold text-foreground">{{ b.brand }}</p>
            <p class="text-xs text-muted-foreground">{{ b.enterprise }} · {{ b.industry }}</p>
          </div>
          <span v-if="b.sponsored" class="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-semibold text-warning-foreground">
            <Sparkles class="h-3 w-3" /> Sponsored
          </span>
        </div>
        <p class="mt-3 text-sm text-foreground">{{ b.purpose }}</p>
        <dl class="mt-3 space-y-1.5 text-xs">
          <div class="flex justify-between"><dt class="text-muted-foreground">Channels</dt><dd class="font-medium text-foreground">{{ b.channels }}</dd></div>
          <div class="flex justify-between"><dt class="text-muted-foreground">Frequency</dt><dd class="font-medium text-foreground">{{ b.frequency }}</dd></div>
          <div class="flex justify-between"><dt class="text-muted-foreground">Duration</dt><dd class="font-medium text-foreground">{{ b.duration }}</dd></div>
          <div class="flex justify-between"><dt class="text-muted-foreground">Data requested</dt><dd class="max-w-[60%] text-right font-medium text-foreground">{{ b.dataRequested }}</dd></div>
        </dl>
        <p v-if="b.benefit" class="mt-3 flex items-center gap-1.5 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success">
          <Check class="h-3.5 w-3.5" /> {{ b.benefit }}
        </p>
        <button
          type="button"
          class="mt-4 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          @click="selected = b"
        >
          Review &amp; opt in
        </button>
      </div>
    </div>

    <ConsentActionDialog
      :open="!!selected"
      :title="`Create consent for ${selected?.brand ?? ''}`"
      :description="`You are allowing ${selected?.enterprise} to send ${(selected?.purpose ?? '').toLowerCase()} via ${selected?.channels}, ${selected?.frequency?.toLowerCase()}, for ${selected?.duration?.toLowerCase()}. No optional channels are pre-selected.`"
      confirm-label="Create consent"
      variant="success"
      impact="Revocation is available at any time."
      @close="selected = null"
      @confirm="optIn"
    />
  </div>
</template>
