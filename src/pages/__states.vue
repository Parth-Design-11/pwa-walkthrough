<script setup lang="ts">
definePageMeta({ public: true });

import { FlaskConical, ExternalLink } from "lucide-vue-next";
import AsyncState from "@/components/AsyncState.vue";
import BrandLogo from "@/components/BrandLogo.vue";
import OtpInput from "@/components/OtpInput.vue";

// Live-screen simulation links: open a real screen with a forced state.
const liveLinks: { label: string; href: string; note: string }[] = [
  { label: "Login — phone prefill", href: "/login?phone=9876543210", note: "URL param pre-fills number" },
  { label: "Login — send OTP error", href: "/login?mockState=error", note: "server error on send OTP" },
  { label: "Login — incorrect OTP", href: "/login?phone=9876543210", note: "enter any 6 digits except 123456" },
  { label: "Login — verify error", href: "/login?phone=9876543210&mockState=error", note: "after OTP step if navigated manually" },
  { label: "Notifications — loading", href: "/notifications?mockState=loading", note: "perpetual skeletons" },
  { label: "Notifications — error", href: "/notifications?mockState=error", note: "error + Retry" },
  { label: "Notifications — empty", href: "/notifications?mockState=empty", note: "empty state" },
  { label: "Wallet — slow (3s)", href: "/wallet?mockLatency=3000", note: "spinners / perceived perf" },
  { label: "Wallet — flaky (50%)", href: "/wallet?mockFailRate=0.5", note: "random failures" },
  { label: "Activity — error", href: "/activity?mockState=error", note: "error + Retry" },
  { label: "Complaint History — empty", href: "/complaint-history?mockState=empty", note: "empty state" },
  { label: "Enterprise write — flaky", href: "/enterprise/1?mockFailRate=1", note: "toggle → error toast + revert" },
];

const edgeCases: string[] = [
  "Empty wallet / no consents",
  "Enterprise with brands but zero active LOBs",
  "Expired / expiring-soon consent (date math)",
  "Revoked-then-regranted consent",
  "LOB with no preferred channels selected",
  "Network failure on initial load (error + retry)",
  "Network failure mid-mutation (optimistic revert + error toast)",
  "Slow network (skeletons, no layout shift)",
  "Very long enterprise/brand names (truncation)",
  "Missing / broken logo image (initials fallback)",
  "Invalid route / deep link → NotFound",
  "Login with fewer than 6 OTP digits (disabled submit)",
  "Login with incorrect OTP (inline error + red inputs)",
];
</script>

<template>
  <div class="mx-auto min-h-screen max-w-3xl bg-background px-5 pb-16">
    <header class="hero-gradient -mx-5 mb-8 px-5 py-8 text-primary-foreground">
      <div class="mx-auto flex max-w-3xl items-center gap-3">
        <FlaskConical class="h-6 w-6" />
        <div>
          <h1 class="font-display text-xl font-bold">States &amp; QA Gallery</h1>
          <p class="text-sm text-primary-foreground/80">
            Every non-happy-path state in one place — for review &amp; QA. Mock mode only.
          </p>
        </div>
      </div>
    </header>

    <!-- Component states -->
    <section class="space-y-3">
      <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Data states (the AsyncState contract)
      </h2>
      <p class="text-sm text-muted-foreground">
        Every data-bound screen renders these four states consistently.
      </p>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <p class="mb-1.5 text-xs font-semibold text-foreground">Loading</p>
          <AsyncState :loading="true" :error="null" :skeleton-rows="2"><div /></AsyncState>
        </div>
        <div>
          <p class="mb-1.5 text-xs font-semibold text-foreground">Error (with Retry)</p>
          <AsyncState :loading="false" error="Simulated error (mockState=error)"><div /></AsyncState>
        </div>
        <div>
          <p class="mb-1.5 text-xs font-semibold text-foreground">Empty</p>
          <AsyncState
            :loading="false"
            :error="null"
            :is-empty="true"
            empty-title="No notifications"
            empty-message="You're all caught up."
          ><div /></AsyncState>
        </div>
        <div>
          <p class="mb-1.5 text-xs font-semibold text-foreground">Loaded (success)</p>
          <AsyncState :loading="false" :error="null" :is-empty="false">
            <div class="space-y-2">
              <div class="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-card">
                <BrandLogo name="HDFC Bank" />
                <div>
                  <p class="text-sm font-semibold text-card-foreground">Consent updated</p>
                  <p class="text-xs text-muted-foreground">Preferences saved successfully</p>
                </div>
              </div>
              <div class="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-card">
                <BrandLogo name="Broken Logo" src="/does-not-exist.png" />
                <div>
                  <p class="text-sm font-semibold text-card-foreground">Initials fallback</p>
                  <p class="text-xs text-muted-foreground">Shown when a logo fails to load</p>
                </div>
              </div>
            </div>
          </AsyncState>
        </div>
      </div>
    </section>

    <!-- Form states -->
    <section class="mt-10 space-y-3">
      <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Form states (login OTP)
      </h2>
      <p class="text-sm text-muted-foreground">
        OTP verification errors are inline (not AsyncState). Mock accepts <code class="text-xs">123456</code>.
      </p>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-2xl border bg-card p-5 shadow-card">
          <p class="mb-3 text-xs font-semibold text-foreground">Incorrect OTP</p>
          <OtpInput model-value="000000" :error="true" />
          <p class="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-destructive">
            Incorrect OTP. Please try again.
          </p>
        </div>
        <div class="rounded-2xl border bg-card p-5 shadow-card">
          <p class="mb-3 text-xs font-semibold text-foreground">Default (no error)</p>
          <OtpInput model-value="123456" />
          <p class="mt-3 text-center text-xs text-muted-foreground">Valid mock OTP</p>
        </div>
      </div>
    </section>

    <!-- Live simulation links -->
    <section class="mt-10 space-y-3">
      <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Live screen simulation
      </h2>
      <p class="text-sm text-muted-foreground">
        Open a real screen with a forced condition (via URL query params — no rebuild).
      </p>
      <div class="grid gap-2 sm:grid-cols-2">
        <NuxtLink
          v-for="link in liveLinks"
          :key="link.href"
          :to="link.href"
          class="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-card transition-colors hover:border-foreground/15"
        >
          <div>
            <p class="text-sm font-semibold text-card-foreground">{{ link.label }}</p>
            <p class="text-xs text-muted-foreground">{{ link.note }}</p>
          </div>
          <ExternalLink class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
        </NuxtLink>
      </div>
    </section>

    <!-- Edge-case checklist -->
    <section class="mt-10 space-y-3">
      <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Edge-case checklist
      </h2>
      <ul class="grid gap-2 sm:grid-cols-2">
        <li
          v-for="(item, i) in edgeCases"
          :key="i"
          class="flex items-start gap-2 rounded-xl border border-border/60 bg-card px-3 py-2.5 text-sm text-card-foreground"
        >
          <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
          {{ item }}
        </li>
      </ul>
    </section>
  </div>
</template>
