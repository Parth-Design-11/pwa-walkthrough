<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import { ArrowRight, ChevronRight } from "lucide-vue-next";
import { fadeUp, stagger } from "@/lib/motionPresets";
import { howConsentWorks } from "@/data/awarenessContent";

const hierarchy = [
  "Enterprise",
  "Brand",
  "Line of business",
  "Purpose",
  "Channel",
  "Time",
  "Frequency",
  "Duration",
];

const reportLifecycle = [
  "You report a consent or communication",
  "Evidence is requested",
  "The enterprise responds",
  "You or the platform review it",
  "It is resolved or escalated",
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
          How it works
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          From the moment a company asks for permission to the moment you decide — here is
          the whole journey.
        </p>
      </div>
    </section>

    <!-- Hierarchy -->
    <section class="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h2 class="font-display text-xl font-bold text-foreground">The consent hierarchy</h2>
      <p class="mt-2 text-sm leading-relaxed text-muted-foreground">
        Permission is described from the company all the way down to how often and for how
        long you can be contacted.
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-2">
        <template v-for="(level, i) in hierarchy" :key="level">
          <span
            class="rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground shadow-sm"
          >
            {{ level }}
          </span>
          <ChevronRight
            v-if="i < hierarchy.length - 1"
            class="h-4 w-4 text-muted-foreground/50"
          />
        </template>
      </div>
    </section>

    <!-- Steps timeline -->
    <section class="border-t border-border bg-card">
      <div class="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 class="font-display text-xl font-bold text-foreground">The consent journey</h2>
        <ol class="mt-8 space-y-6">
          <li
            v-for="(step, i) in howConsentWorks"
            :key="step.title"
            v-motion
            :initial="stagger(i, 40).initial"
            :enter="stagger(i, 40).enter"
            class="relative flex gap-4"
          >
            <div class="flex flex-col items-center">
              <span
                class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
              >
                {{ i + 1 }}
              </span>
              <span
                v-if="i < howConsentWorks.length - 1"
                class="mt-1 w-px flex-1 bg-border"
              />
            </div>
            <div class="pb-2">
              <p class="font-display text-sm font-bold text-foreground">{{ step.title }}</p>
              <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
                {{ step.description }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- What happens when you report -->
    <section class="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h2 class="font-display text-xl font-bold text-foreground">What happens when you report</h2>
      <p class="mt-2 text-sm leading-relaxed text-muted-foreground">
        Reporting flags something for review. It does not automatically decide anyone is at
        fault, and it does not always stop communication on its own — you can choose to
        revoke at the same time.
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-2">
        <template v-for="(stage, i) in reportLifecycle" :key="stage">
          <span
            class="rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground shadow-sm"
          >
            {{ stage }}
          </span>
          <ChevronRight
            v-if="i < reportLifecycle.length - 1"
            class="h-4 w-4 text-muted-foreground/50"
          />
        </template>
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
