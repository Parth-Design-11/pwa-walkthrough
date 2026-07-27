<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { computed } from "vue";
import {
  MessageSquare,
  MessageCircle,
  PhoneCall,
  CalendarClock,
  CheckCircle2,
  ArrowRight,
  PhoneCall as PhoneIcon,
  Flag,
  Clock3,
  Eye,
} from "lucide-vue-next";
import { fadeUp, stagger } from "@/lib/motionPresets";
import ConsentStatusBadge from "@/components/wallet/ConsentStatusBadge.vue";
import WalletIcon from "@/components/wallet/WalletIcon.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import { consents, activityLedger, reports, overviewStats } from "@/data/walletMock";

const stats = overviewStats();

const reviewItems = computed(() =>
  consents.filter((c) => c.status === "pending" || c.status === "claimed").slice(0, 4)
);
const recent = computed(() => activityLedger.slice(0, 5));

const permissionCards = [
  { label: "active consents", value: stats.active, icon: CheckCircle2, tone: "text-success", bg: "bg-success/10" },
  { label: "brands may send SMS", value: stats.sms, icon: MessageSquare, tone: "text-primary", bg: "bg-primary/10" },
  { label: "brands may use WhatsApp", value: stats.whatsapp, icon: MessageCircle, tone: "text-success", bg: "bg-success/10" },
  { label: "brands may call", value: stats.voice, icon: PhoneCall, tone: "text-warning-foreground", bg: "bg-warning/15" },
  { label: "consents have no expiry", value: stats.noExpiry, icon: CalendarClock, tone: "text-muted-foreground", bg: "bg-muted" },
];

const reportStatus = [
  { label: "reports open", value: reports.filter((r) => r.status !== "Resolved").length },
  { label: "response received", value: reports.filter((r) => r.status === "Response received").length },
  { label: "resolved", value: reports.filter((r) => r.status === "Resolved").length },
];

const quickActions = [
  { label: "Review claimed consents", to: "/wallet/review", icon: Eye },
  { label: "See who can call me", to: "/wallet/consents?view=callers", icon: PhoneIcon },
  { label: "Report an unknown consent", to: "/wallet/reported", icon: Flag },
  { label: "Manage quiet hours", to: "/wallet/preferences", icon: Clock3 },
];
</script>

<template>
  <div class="space-y-6">
    <WalletPageHeader eyebrow="Your wallet" title="Overview" />

    <!-- Needs my review -->
    <section class="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h2 class="font-display text-base font-bold text-foreground">Needs my review</h2>
          <p class="text-xs text-muted-foreground">New requests and claimed consents waiting for you</p>
        </div>
        <NuxtLink to="/wallet/review" class="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          View all <ArrowRight class="h-3.5 w-3.5" />
        </NuxtLink>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <NuxtLink
          v-for="(c, i) in reviewItems"
          :key="c.id"
          v-motion
          :initial="stagger(i, 40).initial"
          :enter="stagger(i, 40).enter"
          :to="`/wallet/review?c=${c.id}`"
          class="group rounded-xl border border-border bg-background p-4 transition-all hover:border-primary/40 hover:shadow-card"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="truncate font-display text-sm font-bold text-foreground">{{ c.brand }}</p>
              <p class="truncate text-xs text-muted-foreground">{{ c.enterprise }} · {{ c.lob }}</p>
            </div>
            <ConsentStatusBadge :status="c.status" size="sm" />
          </div>
          <p class="mt-2 line-clamp-2 text-xs text-muted-foreground">{{ c.purpose }}</p>
        </NuxtLink>
      </div>
    </section>

    <!-- Permissions summary -->
    <section>
      <h2 class="mb-3 font-display text-base font-bold text-foreground">Current communication permissions</h2>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div
          v-for="(card, i) in permissionCards"
          :key="card.label"
          v-motion
          :initial="stagger(i, 40).initial"
          :enter="stagger(i, 40).enter"
          class="rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <div :class="['flex h-9 w-9 items-center justify-center rounded-lg', card.bg]">
            <component :is="card.icon" :class="['h-4 w-4', card.tone]" />
          </div>
          <p class="mt-3 font-display text-2xl font-bold tabular-nums text-foreground">{{ card.value }}</p>
          <p class="text-[11px] leading-tight text-muted-foreground">{{ card.label }}</p>
        </div>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-3">
      <!-- Recently changed -->
      <section class="rounded-2xl border border-border bg-card p-5 shadow-card lg:col-span-2">
        <h2 class="mb-4 font-display text-base font-bold text-foreground">Recently changed</h2>
        <ul class="space-y-3">
          <li v-for="ev in recent" :key="ev.id" class="flex items-center gap-3">
            <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
              <WalletIcon :name="ev.icon" :class="['h-4 w-4', ev.tone]" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-foreground">
                <span :class="ev.tone">{{ ev.action }}</span> · {{ ev.brand }}
              </p>
              <p class="truncate text-xs text-muted-foreground">{{ ev.enterprise }} · {{ ev.lob }}</p>
            </div>
            <span class="flex-shrink-0 text-xs text-muted-foreground">{{ ev.date }}</span>
          </li>
        </ul>
        <NuxtLink to="/wallet/activity" class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          View full activity <ArrowRight class="h-3.5 w-3.5" />
        </NuxtLink>
      </section>

      <!-- Report status + quick actions -->
      <div class="space-y-6">
        <section class="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 class="mb-4 font-display text-base font-bold text-foreground">Report status</h2>
          <div class="space-y-2.5">
            <div v-for="rs in reportStatus" :key="rs.label" class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">{{ rs.label }}</span>
              <span class="font-display text-lg font-bold tabular-nums text-foreground">{{ rs.value }}</span>
            </div>
          </div>
          <NuxtLink to="/wallet/reports" class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            View reports <ArrowRight class="h-3.5 w-3.5" />
          </NuxtLink>
        </section>

        <section class="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 class="mb-3 font-display text-base font-bold text-foreground">Quick actions</h2>
          <div class="space-y-2">
            <NuxtLink
              v-for="qa in quickActions"
              :key="qa.label"
              :to="qa.to"
              class="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <component :is="qa.icon" class="h-4 w-4 text-primary" />
              {{ qa.label }}
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
