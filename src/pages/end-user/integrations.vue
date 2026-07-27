<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import { Eye, Zap, Lock, Check, X, ArrowRight } from "lucide-vue-next";
import { fadeUp, stagger } from "@/lib/motionPresets";

const permissionGroups = [
  {
    icon: Eye,
    title: "Read permissions",
    tone: "text-primary",
    bg: "bg-primary/10",
    items: [
      "View consent summary",
      "Search consent relationships",
      "Read consent details",
      "Read preferences",
      "Read activity",
      "Read report status",
      "Read available voluntary opt-ins",
    ],
  },
  {
    icon: Zap,
    title: "Action permissions",
    tone: "text-warning-foreground",
    bg: "bg-warning/10",
    items: [
      "Modify channels",
      "Revoke a consent",
      "Change preferences",
      "Report a consent",
      "Report communication",
      "Submit a complaint",
      "Generate an export",
    ],
  },
  {
    icon: Lock,
    title: "Sensitive permissions",
    tone: "text-destructive",
    bg: "bg-destructive/10",
    items: [
      "Approve consent",
      "Bulk approve or revoke",
      "Export complete history",
      "Add or remove a SIM",
      "Change security information",
      "Delegate access",
    ],
  },
];

const exampleCan = [
  "Read consent summary",
  "Search consents",
  "Prepare revocation actions",
];
const exampleCannot = ["Approve new consents", "Perform bulk actions without confirmation"];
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
          Connected apps &amp; assistants
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Connect supported AI assistants and applications to your Consent Wallet. You decide
          what each one can see and do — and sensitive actions always need your confirmation.
        </p>
      </div>
    </section>

    <!-- Permission categories -->
    <section class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-4 lg:grid-cols-3">
        <div
          v-for="(group, i) in permissionGroups"
          :key="group.title"
          v-motion
          :initial="stagger(i, 60).initial"
          :enter="stagger(i, 60).enter"
          class="rounded-2xl border border-border bg-card p-5 shadow-card"
        >
          <div :class="['flex h-11 w-11 items-center justify-center rounded-xl', group.bg]">
            <component :is="group.icon" :class="['h-5 w-5', group.tone]" />
          </div>
          <p class="mt-4 font-display text-sm font-bold text-foreground">{{ group.title }}</p>
          <ul class="mt-3 space-y-2">
            <li
              v-for="item in group.items"
              :key="item"
              class="flex items-start gap-2 text-sm text-muted-foreground"
            >
              <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-border" />
              {{ item }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Example card -->
      <h2 class="mt-14 font-display text-xl font-bold text-foreground">
        Example: a connected assistant
      </h2>
      <div class="mt-5 max-w-md rounded-2xl border border-border bg-card p-5 shadow-card">
        <div class="flex items-center justify-between">
          <p class="font-display text-base font-bold text-foreground">ChatGPT</p>
          <span class="inline-flex items-center rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
            Connected
          </span>
        </div>
        <div class="mt-4 space-y-2">
          <p class="flex items-center gap-2 text-sm text-foreground">
            <Check class="h-4 w-4 text-success" /> {{ exampleCan[0] }}
          </p>
          <p v-for="c in exampleCan.slice(1)" :key="c" class="flex items-center gap-2 text-sm text-foreground">
            <Check class="h-4 w-4 text-success" /> {{ c }}
          </p>
          <p v-for="c in exampleCannot" :key="c" class="flex items-center gap-2 text-sm text-muted-foreground">
            <X class="h-4 w-4 text-destructive" /> {{ c }}
          </p>
        </div>
        <p class="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
          Last used: 24 July 2026, 11:45 AM
        </p>
      </div>

      <NuxtLink
        to="/login"
        class="mt-10 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-card transition-transform hover:bg-primary/90 active:scale-[0.98]"
      >
        Manage connected apps
        <ArrowRight class="h-4 w-4" />
      </NuxtLink>
    </section>
  </div>
</template>
