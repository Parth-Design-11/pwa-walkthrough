<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import {
  ArrowRight,
  ShieldCheck,
  Building2,
  FileText,
  SlidersHorizontal,
  ShieldOff,
  Flag,
  History,
  Bell,
  Bot,
  Check,
  X,
} from "lucide-vue-next";
import InteractiveSampleConsent from "@/components/enduser/InteractiveSampleConsent.vue";
import { fadeUp, stagger } from "@/lib/motionPresets";
import {
  howConsentWorks,
  userCapabilities,
  consentVariesBy,
} from "@/data/awarenessContent";

const capabilityIcons: Record<string, unknown> = {
  Building2,
  FileText,
  SlidersHorizontal,
  ShieldOff,
  Flag,
  History,
  Bell,
  Bot,
};
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-20 lg:px-8">
        <div v-motion :initial="fadeUp.initial" :enter="fadeUp.enter">
          <span
            class="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm"
          >
            <ShieldCheck class="h-3.5 w-3.5 text-primary" />
            Your consent, in plain language
          </span>
          <h1 class="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
            Your number.<br />Your choices.
          </h1>
          <p class="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            See which enterprises claim permission to contact you, control how they
            may reach you, and report anything you do not recognise.
          </p>

          <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <NuxtLink
              to="/login"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-card transition-transform hover:bg-primary/90 active:scale-[0.98]"
            >
              Check my consents
              <ArrowRight class="h-4 w-4" />
            </NuxtLink>
            <NuxtLink
              to="/end-user/understand-consent"
              class="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
            >
              Understand how consent works
            </NuxtLink>
          </div>
          <NuxtLink
            to="/end-user/verify"
            class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Verify a sender or consent notice
            <ArrowRight class="h-3.5 w-3.5" />
          </NuxtLink>
        </div>

        <div v-motion :initial="stagger(1, 120).initial" :enter="stagger(1, 120).enter">
          <InteractiveSampleConsent />
        </div>
      </div>
    </section>

    <!-- Consent is not one permanent yes -->
    <section class="border-t border-border bg-card">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Consent is not one permanent yes
          </h2>
          <p class="mt-3 text-base leading-relaxed text-muted-foreground">
            Permission can vary at every level. You decide what you allow — and you can
            change it whenever you want.
          </p>
        </div>

        <div class="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            v-for="(item, i) in consentVariesBy"
            :key="item.label"
            v-motion
            :initial="stagger(i, 60).initial"
            :enter="stagger(i, 60).enter"
            class="rounded-2xl border border-border bg-background p-4 shadow-sm"
          >
            <p class="text-xs font-semibold uppercase tracking-wider text-primary">
              {{ item.label }}
            </p>
            <p class="mt-1.5 text-sm text-foreground">{{ item.example }}</p>
          </div>
        </div>

        <div class="mx-auto mt-8 max-w-3xl rounded-2xl bg-primary/5 px-6 py-5 text-center">
          <p class="text-sm leading-relaxed text-foreground sm:text-base">
            For example: you may allow service communication from a bank, receive card
            offers through WhatsApp, but stop personal-loan calls.
          </p>
        </div>
      </div>
    </section>

    <!-- How consent works -->
    <section class="border-t border-border">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How consent works
          </h2>
          <p class="mt-3 text-base leading-relaxed text-muted-foreground">
            A simple, predictable flow — from the first request to your final say.
          </p>
        </div>

        <ol class="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="(step, i) in howConsentWorks"
            :key="step.title"
            v-motion
            :initial="stagger(i, 60).initial"
            :enter="stagger(i, 60).enter"
            class="relative rounded-2xl border border-border bg-card p-5 shadow-card"
          >
            <span
              class="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {{ i + 1 }}
            </span>
            <p class="mt-3 font-display text-sm font-bold text-foreground">{{ step.title }}</p>
            <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {{ step.description }}
            </p>
          </li>
        </ol>
      </div>
    </section>

    <!-- What users can do -->
    <section class="border-t border-border bg-card">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            What you can do
          </h2>
          <p class="mt-3 text-base leading-relaxed text-muted-foreground">
            Your Consent Wallet puts every control in one place.
          </p>
        </div>

        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(cap, i) in userCapabilities"
            :key="cap.title"
            v-motion
            :initial="stagger(i, 50).initial"
            :enter="stagger(i, 50).enter"
            class="rounded-2xl border border-border bg-background p-5 shadow-sm"
          >
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
              <component :is="capabilityIcons[cap.icon]" class="h-5 w-5 text-primary" />
            </div>
            <p class="mt-4 font-display text-sm font-bold text-foreground">{{ cap.title }}</p>
            <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {{ cap.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Approve/revoke equal prominence callout -->
    <section class="border-t border-border">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="rounded-2xl border border-success/30 bg-success/5 p-6">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-success/15">
              <Check class="h-5 w-5 text-success" />
            </div>
            <p class="mt-4 font-display text-lg font-bold text-foreground">Say yes, clearly</p>
            <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Approve exactly what you want — the right brand, the right channels, on your terms.
            </p>
          </div>
          <div class="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/15">
              <X class="h-5 w-5 text-destructive" />
            </div>
            <p class="mt-4 font-display text-lg font-bold text-foreground">Withdraw, just as easily</p>
            <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Revoking is never buried. Stopping communication is as simple as allowing it.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Final CTA -->
    <section class="border-t border-border">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="hero-gradient relative overflow-hidden rounded-3xl px-6 py-12 text-center shadow-card sm:px-12">
          <div class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary-foreground/10" />
          <div class="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-primary-foreground/[0.08]" />
          <h2 class="relative font-display text-2xl font-bold text-primary-foreground sm:text-3xl">
            See who claims permission to contact you
          </h2>
          <p class="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
            Understand what that permission includes, control how they reach you, and
            report anything you do not recognise.
          </p>
          <div class="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <NuxtLink
              to="/login"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-foreground px-6 py-3.5 text-sm font-semibold text-primary shadow-card transition-transform hover:opacity-95 active:scale-[0.98]"
            >
              Check my consents
              <ArrowRight class="h-4 w-4" />
            </NuxtLink>
            <NuxtLink
              to="/end-user/how-it-works"
              class="inline-flex items-center justify-center gap-2 rounded-xl border border-primary-foreground/30 px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              See how it works
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
