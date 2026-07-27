<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref } from "vue";
import { toast } from "vue-sonner";
import { Clock, ArrowRight, Building2 } from "lucide-vue-next";
import WalletToggle from "@/components/wallet/WalletToggle.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import ConsentActionDialog from "@/components/wallet/ConsentActionDialog.vue";
import { industryPreferences } from "@/data/walletMock";
import { useLanguage } from "@/composables/useLanguage";

const { language } = useLanguage();

const globalPrefs = ref({
  sms: true,
  whatsapp: true,
  rcs: false,
  voice: false,
  quietHours: true,
  educational: true,
  automatedCalls: false,
});

const quietFrom = ref("21:00");
const quietTo = ref("08:00");
const frequency = ref("Twice per month");

const industries = ref(industryPreferences.map((p) => ({ ...p })));

const overrides = ref([
  { rule: "Allow home-loan enquiry calls from HDFC Bank", scope: "Enterprise override", on: true },
  { rule: "Block all Real estate promotions", scope: "Industry rule", on: true },
]);

const precedence = [
  "User-wide preference",
  "Industry preference",
  "Enterprise preference",
  "Brand preference",
  "LOB-specific consent",
];

const showImpact = ref(false);

function save() {
  showImpact.value = true;
}
function confirmSave() {
  showImpact.value = false;
  toast.success("Preferences saved · receipt RCP-9931");
}
</script>

<template>
  <div class="max-w-4xl">
    <WalletPageHeader
      eyebrow="Rules"
      title="Preferences"
      subtitle="How and when enterprises may contact you."
    />

    <!-- Global -->
    <section class="rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 class="font-display text-base font-bold text-foreground">Global preferences</h2>
      <div class="mt-4 space-y-1">
        <div v-for="(label, key) in { sms: 'SMS', whatsapp: 'WhatsApp', rcs: 'RCS', voice: 'Voice calls', automatedCalls: 'Automated voice calls', educational: 'Educational messages' }" :key="key" class="flex items-center justify-between border-b border-border/60 py-3 last:border-0">
          <span class="text-sm font-medium text-foreground">{{ label }}</span>
          <WalletToggle v-model="globalPrefs[key as keyof typeof globalPrefs]" :label="label" />
        </div>
      </div>

      <!-- Quiet hours -->
      <div class="mt-4 rounded-xl border border-border bg-background p-4">
        <div class="flex items-center justify-between">
          <span class="flex items-center gap-2 text-sm font-medium text-foreground">
            <Clock class="h-4 w-4 text-primary" /> Quiet hours
          </span>
          <WalletToggle v-model="globalPrefs.quietHours" label="Quiet hours" />
        </div>
        <div v-if="globalPrefs.quietHours" class="mt-3 flex items-center gap-3">
          <input v-model="quietFrom" type="time" class="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground" />
          <span class="text-sm text-muted-foreground">to</span>
          <input v-model="quietTo" type="time" class="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground" />
        </div>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label class="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Max promotional frequency</label>
          <select v-model="frequency" class="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground">
            <option>Once per month</option>
            <option>Twice per month</option>
            <option>Weekly</option>
            <option>No limit</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preferred language</label>
          <input :value="language" disabled class="w-full rounded-lg border border-border bg-muted px-3 py-2.5 text-sm text-muted-foreground" />
        </div>
      </div>
    </section>

    <!-- Industry-level -->
    <section class="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 class="font-display text-base font-bold text-foreground">Industry-level preferences</h2>
      <div class="mt-4 overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th class="pb-2 pr-4 font-semibold">Industry</th>
              <th class="pb-2 pr-4 font-semibold">SMS</th>
              <th class="pb-2 pr-4 font-semibold">WhatsApp</th>
              <th class="pb-2 pr-4 font-semibold">Voice</th>
              <th class="pb-2 font-semibold">Frequency</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ind in industries" :key="ind.industry" class="border-b border-border/60 last:border-0">
              <td class="py-3 pr-4 font-medium text-foreground">{{ ind.industry }}</td>
              <td class="py-3 pr-4">
                <span :class="ind.sms === 'Allowed' ? 'text-success' : 'text-destructive'">{{ ind.sms }}</span>
              </td>
              <td class="py-3 pr-4">
                <span :class="ind.whatsapp === 'Allowed' ? 'text-success' : 'text-destructive'">{{ ind.whatsapp }}</span>
              </td>
              <td class="py-3 pr-4">
                <span :class="ind.voice === 'Allowed' ? 'text-success' : 'text-destructive'">{{ ind.voice }}</span>
              </td>
              <td class="py-3 text-muted-foreground">{{ ind.frequency }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Overrides -->
    <section class="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 class="font-display text-base font-bold text-foreground">Enterprise &amp; brand overrides</h2>
      <p class="mt-1 text-sm text-muted-foreground">A specific enterprise or brand can override a broader rule.</p>
      <div class="mt-4 space-y-2">
        <div v-for="(o, i) in overrides" :key="i" class="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
          <div class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Building2 class="h-4 w-4 text-primary" />
            </span>
            <div>
              <p class="text-sm font-medium text-foreground">{{ o.rule }}</p>
              <p class="text-xs text-muted-foreground">{{ o.scope }}</p>
            </div>
          </div>
          <WalletToggle v-model="o.on" :label="o.rule" />
        </div>
      </div>
    </section>

    <!-- Precedence -->
    <section class="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 class="font-display text-base font-bold text-foreground">Rule precedence</h2>
      <p class="mt-1 text-sm text-muted-foreground">When rules conflict, the more specific one wins.</p>
      <div class="mt-4 flex flex-wrap items-center gap-2">
        <template v-for="(p, i) in precedence" :key="p">
          <span class="rounded-xl border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">{{ p }}</span>
          <ArrowRight v-if="i < precedence.length - 1" class="h-4 w-4 text-muted-foreground/50" />
        </template>
      </div>
    </section>

    <div class="mt-6 flex justify-end">
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        @click="save"
      >
        Save preferences
      </button>
    </div>

    <ConsentActionDialog
      :open="showImpact"
      title="Review the impact"
      description="This change will affect 14 active consents across 9 enterprises. Voice calls will be disabled. SMS and WhatsApp permissions will remain unchanged."
      confirm-label="Save changes"
      variant="default"
      impact="Consents with a specific override will keep their own settings."
      @close="showImpact = false"
      @confirm="confirmSave"
    />
  </div>
</template>
