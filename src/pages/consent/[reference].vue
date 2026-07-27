<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import { computed } from "vue";
import { useRoute } from "vue-router";
import {
  BadgeCheck,
  ShieldAlert,
  ArrowRight,
  Flag,
  ShieldCheck,
  MessageSquare,
  MessageCircle,
  Radio,
  Phone,
} from "lucide-vue-next";
import { fadeUp } from "@/lib/motionPresets";
import ConsentStatusBadge from "@/components/wallet/ConsentStatusBadge.vue";
import { consents, channelList } from "@/data/walletMock";

const route = useRoute();
const reference = computed(() => String(route.params.reference || ""));

/** Match the deep-linked reference, or fall back to a claimed sample. */
const consent = computed(
  () =>
    consents.find((c) => c.reference.toLowerCase() === reference.value.toLowerCase()) ??
    consents.find((c) => c.status === "claimed") ??
    consents[0]
);

const channelIcons: Record<string, unknown> = {
  SMS: MessageSquare,
  WhatsApp: MessageCircle,
  RCS: Radio,
  Voice: Phone,
};

const loginLink = computed(() => ({
  path: "/login",
  query: { redirect: `/wallet/review?c=${consent.value.id}` },
}));
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
    <p v-motion :initial="fadeUp.initial" :enter="fadeUp.enter" class="text-sm font-medium text-muted-foreground">
      You opened a consent notice
    </p>
    <h1 class="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
      Review before you decide
    </h1>

    <div class="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-card">
      <div class="card-header-gradient px-6 py-5">
        <div class="flex items-center justify-between">
          <div>
            <p class="card-header-text-muted text-[11px] font-semibold uppercase tracking-wider">Reference {{ consent.reference }}</p>
            <p class="card-header-text font-display text-lg font-bold">{{ consent.brand }}</p>
          </div>
          <span class="inline-flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
            <BadgeCheck v-if="consent.verified" class="h-3.5 w-3.5" />
            <ShieldAlert v-else class="h-3.5 w-3.5" />
            {{ consent.verified ? "Verified" : "Unverified" }}
          </span>
        </div>
      </div>

      <div class="space-y-5 p-6">
        <div class="flex items-center justify-between">
          <span class="text-sm text-muted-foreground">Current status</span>
          <ConsentStatusBadge :status="consent.status" />
        </div>

        <dl class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt class="text-xs text-muted-foreground">Enterprise</dt>
            <dd class="font-medium text-foreground">{{ consent.enterpriseLegal }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Line of business</dt>
            <dd class="font-medium text-foreground">{{ consent.lob }}</dd>
          </div>
          <div class="col-span-2">
            <dt class="text-xs text-muted-foreground">Purpose</dt>
            <dd class="font-medium text-foreground">{{ consent.purpose }}</dd>
          </div>
        </dl>

        <div>
          <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Requested channels</p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="ch in channelList(consent.channels)"
              :key="ch.label"
              :class="[
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-medium',
                ch.on ? 'border-success/40 bg-success/10 text-foreground' : 'border-border bg-background text-muted-foreground line-through',
              ]"
            >
              <component :is="channelIcons[ch.label]" class="h-4 w-4" />
              {{ ch.label }}
            </span>
          </div>
        </div>

        <div class="rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
          To keep your data safe, sign in with your mobile number to approve, modify, revoke or report
          this consent. We brought you straight here — you will return to this consent after signing in.
        </div>

        <div class="flex flex-col gap-2 sm:flex-row">
          <NuxtLink :to="loginLink" class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-card hover:bg-primary/90">
            Sign in to review <ArrowRight class="h-4 w-4" />
          </NuxtLink>
          <NuxtLink :to="loginLink" class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-3 text-sm font-semibold text-destructive hover:bg-destructive/10">
            <Flag class="h-4 w-4" /> I don't recognise this
          </NuxtLink>
        </div>
        <NuxtLink to="/end-user/verify" class="flex items-center justify-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ShieldCheck class="h-4 w-4" /> Verify this sender first
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
