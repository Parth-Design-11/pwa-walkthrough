<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import {
  ShieldCheck,
  EyeOff,
  Hand,
  Smartphone,
  ScrollText,
  Scale,
  ArrowRight,
} from "lucide-vue-next";
import { fadeUp, stagger } from "@/lib/motionPresets";

const principles = [
  {
    icon: Hand,
    title: "No dark patterns",
    description:
      "We never preselect promotional channels, hide the option to say no, or nudge you toward more communication. Approving and withdrawing get equal prominence.",
  },
  {
    icon: Scale,
    title: "Built for your decisions",
    description:
      "The experience optimises for understanding and informed choice — not maximum opt-in. Every action explains its consequence before you confirm.",
  },
  {
    icon: EyeOff,
    title: "Data minimisation",
    description:
      "We do not log OTPs, full mobile numbers, access tokens or the private content of your reports. You see your number masked by default.",
  },
  {
    icon: Smartphone,
    title: "Shared-device mode",
    description:
      "On a shared device we use shorter sessions, avoid persistent login and sensitive caching, and keep a prominent sign-out within reach.",
  },
  {
    icon: ScrollText,
    title: "A receipt for everything",
    description:
      "Approvals, revocations, reports and preference changes each produce a receipt and an entry in your activity ledger.",
  },
  {
    icon: ShieldCheck,
    title: "Regulation-aligned",
    description:
      "The Consent Wallet operates within the DPDPA 2023 and TCCCPR frameworks — explained in plain language, never as a barrier.",
  },
];
</script>

<template>
  <div>
    <!-- Header -->
    <section class="border-b border-border bg-card">
      <div class="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h1
          v-motion
          :initial="fadeUp.initial"
          :enter="fadeUp.enter"
          class="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Trust &amp; security
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          The Consent Wallet is designed to make you feel in control of your communication
          permissions — not to navigate a regulatory database.
        </p>
      </div>
    </section>

    <!-- Principles -->
    <section class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="(p, i) in principles"
          :key="p.title"
          v-motion
          :initial="stagger(i, 50).initial"
          :enter="stagger(i, 50).enter"
          class="rounded-2xl border border-border bg-card p-5 shadow-card"
        >
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
            <component :is="p.icon" class="h-5 w-5 text-primary" />
          </div>
          <p class="mt-4 font-display text-sm font-bold text-foreground">{{ p.title }}</p>
          <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">{{ p.description }}</p>
        </div>
      </div>

      <NuxtLink
        to="/login"
        class="mt-10 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-card transition-transform hover:bg-primary/90 active:scale-[0.98]"
      >
        Check my consents
        <ArrowRight class="h-4 w-4" />
      </NuxtLink>
    </section>
  </div>
</template>
