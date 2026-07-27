<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import { ref, computed } from "vue";
import {
  Search,
  BadgeCheck,
  ShieldAlert,
  HelpCircle,
  AlertTriangle,
  Info,
} from "lucide-vue-next";
import { fadeUp } from "@/lib/motionPresets";

type VerifyState = "verified" | "partial" | "unable" | "suspicious";

interface VerifyResult {
  state: VerifyState;
  enterprise?: string;
  brand?: string;
  lob?: string;
  sender?: string;
  grievance?: string;
  valid?: boolean;
  nextAction: string;
}

/** Illustrative sample directory — a real deployment resolves this via the backend. */
const sampleDirectory: Record<string, VerifyResult> = {
  "abc loans": {
    state: "verified",
    enterprise: "ABC Financial Services Pvt Ltd",
    brand: "ABC Loans",
    lob: "Personal Loans",
    sender: "AD-ABCLNS",
    grievance: "grievance@abcfinancial.example",
    valid: true,
    nextAction: "This sender is registered. You can trust messages that match this identity.",
  },
  "ad-abclns": {
    state: "verified",
    enterprise: "ABC Financial Services Pvt Ltd",
    brand: "ABC Loans",
    lob: "Personal Loans",
    sender: "AD-ABCLNS",
    grievance: "grievance@abcfinancial.example",
    valid: true,
    nextAction: "This SMS header is registered to a verified enterprise.",
  },
  "abc travel": {
    state: "partial",
    enterprise: "ABC Travel Ltd",
    brand: "ABC Travel",
    sender: "Not on record",
    grievance: "care@abctravel.example",
    valid: false,
    nextAction:
      "We found the enterprise, but could not match this exact sender. Confirm the sender ID before trusting it.",
  },
  "win prize now": {
    state: "suspicious",
    sender: "VM-WINBIG",
    valid: false,
    nextAction:
      "This does not match any registered sender and shows signs of a scam. Do not share personal details. Report it.",
  },
};

const inputTypes = [
  "Enterprise name",
  "Brand",
  "SMS header",
  "Sender ID",
  "Consent reference",
];
const selectedType = ref(inputTypes[0]);
const query = ref("");
const result = ref<VerifyResult | null>(null);
const searched = ref(false);

function verify() {
  const key = query.value.trim().toLowerCase();
  searched.value = true;
  if (!key) {
    result.value = null;
    return;
  }
  result.value =
    sampleDirectory[key] ?? {
      state: "unable",
      nextAction:
        "We could not verify this reference. Check the spelling, or if you received a message from it, treat it with caution and report anything suspicious.",
    };
}

const stateConfig: Record<
  VerifyState,
  { label: string; icon: unknown; badge: string; ring: string }
> = {
  verified: {
    label: "Verified match",
    icon: BadgeCheck,
    badge: "bg-success/10 text-success",
    ring: "border-success/40",
  },
  partial: {
    label: "Partial match",
    icon: Info,
    badge: "bg-warning/10 text-warning-foreground",
    ring: "border-warning/40",
  },
  unable: {
    label: "Unable to verify",
    icon: HelpCircle,
    badge: "bg-muted text-muted-foreground",
    ring: "border-border",
  },
  suspicious: {
    label: "Potentially suspicious",
    icon: ShieldAlert,
    badge: "bg-destructive/10 text-destructive",
    ring: "border-destructive/40",
  },
};

const currentConfig = computed(() =>
  result.value ? stateConfig[result.value.state] : null
);
</script>

<template>
  <div>
    <!-- Header -->
    <section class="border-b border-border bg-card">
      <div class="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h1
          v-motion
          :initial="fadeUp.initial"
          :enter="fadeUp.enter"
          class="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Verify an enterprise, sender or consent notice
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Check whether a message or caller is who they claim to be. This tool does not reveal
          anyone's personal consent — sign in for that.
        </p>
      </div>
    </section>

    <!-- Tool -->
    <section class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
        <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          What are you checking?
        </p>
        <div class="mb-4 flex flex-wrap gap-2">
          <button
            v-for="t in inputTypes"
            :key="t"
            type="button"
            :class="[
              'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
              selectedType === t
                ? 'border-transparent bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:text-foreground',
            ]"
            @click="selectedType = t"
          >
            {{ t }}
          </button>
        </div>

        <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent="verify">
          <div class="flex flex-1 items-center gap-2 rounded-xl border border-border bg-background px-3.5">
            <Search class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <input
              v-model="query"
              :placeholder="`Enter ${selectedType.toLowerCase()}`"
              class="h-12 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <button
            type="submit"
            class="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-transform hover:bg-primary/90 active:scale-[0.98]"
          >
            Verify
          </button>
        </form>
        <p class="mt-3 text-xs text-muted-foreground">
          Try <span class="font-semibold text-foreground">ABC Loans</span>,
          <span class="font-semibold text-foreground">AD-ABCLNS</span> or
          <span class="font-semibold text-foreground">Win Prize Now</span> to see how results look.
        </p>
      </div>

      <!-- Result -->
      <div
        v-if="searched && result && currentConfig"
        v-motion
        :initial="fadeUp.initial"
        :enter="fadeUp.enter"
        :class="['mt-5 rounded-2xl border-2 bg-card p-5 shadow-card sm:p-6', currentConfig.ring]"
      >
        <div class="flex items-center gap-3">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
            <component :is="currentConfig.icon" class="h-6 w-6 text-foreground" />
          </div>
          <div>
            <span
              :class="['inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold', currentConfig.badge]"
            >
              {{ currentConfig.label }}
            </span>
            <p v-if="result.enterprise" class="mt-1 font-display text-base font-bold text-foreground">
              {{ result.enterprise }}
            </p>
          </div>
        </div>

        <dl
          v-if="result.enterprise || result.sender"
          class="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-border pt-5 text-sm sm:grid-cols-2"
        >
          <div v-if="result.brand">
            <dt class="text-xs text-muted-foreground">Brand</dt>
            <dd class="font-medium text-foreground">{{ result.brand }}</dd>
          </div>
          <div v-if="result.lob">
            <dt class="text-xs text-muted-foreground">Line of business</dt>
            <dd class="font-medium text-foreground">{{ result.lob }}</dd>
          </div>
          <div v-if="result.sender">
            <dt class="text-xs text-muted-foreground">Registered sender</dt>
            <dd class="font-medium text-foreground">{{ result.sender }}</dd>
          </div>
          <div v-if="result.grievance">
            <dt class="text-xs text-muted-foreground">Grievance contact</dt>
            <dd class="font-medium text-foreground">{{ result.grievance }}</dd>
          </div>
          <div v-if="typeof result.valid === 'boolean'">
            <dt class="text-xs text-muted-foreground">Reference valid</dt>
            <dd class="font-medium text-foreground">{{ result.valid ? "Yes" : "Not confirmed" }}</dd>
          </div>
        </dl>

        <div class="mt-5 flex items-start gap-2 rounded-xl bg-muted/60 px-4 py-3">
          <AlertTriangle class="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <p class="text-sm leading-relaxed text-foreground">{{ result.nextAction }}</p>
        </div>

        <div v-if="result.state === 'suspicious' || result.state === 'partial'" class="mt-4">
          <NuxtLink
            to="/login"
            class="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground transition-transform hover:bg-destructive/90 active:scale-[0.98]"
          >
            Sign in to report this
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
