<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import {
  Bell,
  AlertTriangle,
  ShieldCheck,
  Wallet,
  ChevronRight,
} from "lucide-vue-next";
import { useEnterpriseStore } from "@/stores/enterprises";
import { useBrandStore } from "@/stores/brand";
import { useNotifications } from "@/composables/useNotifications";
import { useDndStatus } from "@/composables/useDndStatus";
import { useAutoScrollCarousel } from "@/composables/useAutoScrollCarousel";
import { maybeShowInstallNudge } from "@/composables/useInstallNudge";
import { fadeUp, stagger } from "@/lib/motionPresets";
import ConsentOsLogo from "@/components/ConsentOsLogo.vue";
import { useConsentCounts } from "@/composables/useConsentCounts";
import { isUseMock } from "@/services/mockConfig";
import AsyncState from "@/components/AsyncState.vue";
import type { Enterprise } from "@/services/types";

const router = useRouter();
const brandStore = useBrandStore();
const { canCycleBrand } = storeToRefs(brandStore);

const enterpriseStore = useEnterpriseStore();
const { enterprises, loading, error } = storeToRefs(enterpriseStore);

const { counts, reload: reloadCounts } = useConsentCounts();
const { isNotInDnd } = useDndStatus();

const { notifications } = useNotifications();

onMounted(() => {
  void enterpriseStore.ensureLoaded();
  void reloadCounts();
  maybeShowInstallNudge();
});

const unreadCount = computed(() => {
  if (!isUseMock()) return 0;
  return (notifications.value ?? []).filter((n) => n.unread).length;
});

const activeCount = computed(() => {
  if (counts.value) return counts.value.approved;
  return enterprises.value.filter((e) => e.status === "active").length;
});
const pendingCount = computed(() => {
  if (counts.value) return counts.value.pending;
  return enterprises.value.filter((e) => e.status === "pending").length;
});
const revokedCount = computed(() => {
  if (counts.value) return counts.value.revoked;
  return enterprises.value.filter((e) => e.status === "revoked").length;
});

const quickActions = computed(() => {
  const actions = [
    {
      id: "pending",
      icon: ShieldCheck,
      label: "Review New Requests",
      desc: "See who wants to get in touch",
      badge: pendingCount.value,
      to: { path: "/wallet", query: { filter: "pending" } },
    },
    {
      id: "active",
      icon: Wallet,
      label: "My Opted-in Brands",
      desc: "Manage your opted-in brands",
      badge: 0,
      to: { path: "/wallet", query: { filter: "active" } },
    },
    {
      id: "complaint",
      icon: AlertTriangle,
      label: "Raise a Complaint",
      desc: "Report unauthorised spam",
      badge: 0,
      to: { path: "/complaint" },
    },
  ];
  return isNotInDnd.value ? actions.filter((a) => a.id !== "pending") : actions;
});

function onQuickAction(to: { path: string; query?: Record<string, string> }) {
  router.push(to);
}

function preferredChannels(ent: Enterprise): string[] {
  return [
    ...new Set(
      ent.brands.flatMap((b) =>
        b.lobs.filter((l) => l.consentEnabled).flatMap((l) => l.preferredChannels)
      )
    ),
  ];
}

function activeLobNames(ent: Enterprise): string[] {
  return ent.brands
    .flatMap((b) => b.lobs)
    .filter((l) => l.consentEnabled)
    .map((l) => l.name);
}

const contactable = computed(() =>
  enterprises.value
    .filter((e) => e.status !== "revoked" && preferredChannels(e).length > 0)
    .slice(0, 4)
);

const carouselEmpty = computed(
  () => !loading.value && !error.value && contactable.value.length === 0
);

const carouselTrack = ref<HTMLElement | null>(null);
useAutoScrollCarousel(carouselTrack);
</script>

<template>
  <div class="relative min-h-screen overflow-x-hidden bg-background pb-24">
    <!-- Sticky header -->
    <div
      class="fixed left-0 right-0 top-0 z-50 mx-auto flex max-w-lg items-center justify-between bg-background/80 px-5 pb-2 pt-6 backdrop-blur-lg"
    >
      <div class="flex items-center gap-3">
        <button
          :class="canCycleBrand ? 'cursor-pointer' : ''"
          aria-label="Switch brand"
          @click="canCycleBrand && brandStore.cycleBrand()"
        >
          <div class="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
            <ConsentOsLogo class="h-5 w-5" color="#ffffff" />
          </div>
        </button>
        <div>
          <p class="font-display text-base font-bold leading-tight text-foreground">
            Consent Wallet
          </p>
          <p class="text-[11px] text-muted-foreground">
            Stop spam. Stay in control.
          </p>
        </div>
      </div>
      <button
        class="relative rounded-xl bg-card p-2 shadow-card"
        aria-label="Notifications"
        @click="router.push('/notifications')"
      >
        <Bell class="h-5 w-5 text-foreground" />
        <template v-if="unreadCount > 0">
          <span class="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-destructive" />
          <span class="absolute right-1.5 top-1.5 h-2.5 w-2.5 animate-ping-slow rounded-full bg-destructive" />
        </template>
      </button>
    </div>

    <!-- Hero -->
    <div class="mt-[84px] px-5">
      <div
        v-motion
        :initial="fadeUp.initial"
        :enter="fadeUp.enter"
        class="hero-gradient relative overflow-hidden rounded-2xl p-5 shadow-card"
      >
        <div class="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary-foreground/10" />
        <div class="absolute -bottom-6 -left-6 h-20 w-20 rounded-full bg-primary-foreground/[0.08]" />
        <p class="relative mb-1 text-sm font-medium text-primary-foreground/80">
          Hello there 👋
        </p>
        <h1 class="relative mb-2 font-display text-[22px] font-bold leading-tight text-primary-foreground">
          Choose which brands can<br />message &amp; call you
        </h1>
        <p class="relative max-w-[85%] text-xs leading-relaxed text-primary-foreground/70">
          One place to manage all marketing messages &amp; calls from brands.
        </p>
      </div>
    </div>

    <!-- Stats -->
    <div class="mt-4 px-5">
      <div
        :class="[
          'grid gap-2.5',
          isNotInDnd ? 'grid-cols-2' : 'grid-cols-3',
        ]"
      >
        <button
          v-motion
          :initial="stagger(0, 80).initial"
          :enter="stagger(0, 80).enter"
          class="rounded-2xl border border-border/50 bg-card p-3.5 text-center shadow-sm"
          @click="router.push('/wallet')"
        >
          <span class="font-display text-xl font-bold tabular-nums text-green-600">{{ activeCount }}</span>
          <p class="mt-0.5 text-[10px] font-medium text-muted-foreground">Opted-in</p>
        </button>
        <button
          v-if="!isNotInDnd"
          v-motion
          :initial="stagger(1, 80).initial"
          :enter="stagger(1, 80).enter"
          class="rounded-2xl border border-border/50 bg-card p-3.5 text-center shadow-sm"
          @click="router.push({ path: '/wallet', query: { filter: 'pending' } })"
        >
          <span class="font-display text-xl font-bold tabular-nums text-warning">{{ pendingCount }}</span>
          <p class="mt-0.5 text-[10px] font-medium text-muted-foreground">New Requests</p>
        </button>
        <button
          v-motion
          :initial="stagger(isNotInDnd ? 1 : 2, 80).initial"
          :enter="stagger(isNotInDnd ? 1 : 2, 80).enter"
          class="rounded-2xl border border-border/50 bg-card p-3.5 text-center shadow-sm"
          @click="router.push({ path: '/wallet', query: { filter: 'revoked' } })"
        >
          <span class="font-display text-xl font-bold tabular-nums text-destructive">{{ revokedCount }}</span>
          <p class="mt-0.5 text-[10px] font-medium text-muted-foreground">Opted-out</p>
        </button>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="mt-6 px-5">
      <h2 class="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Quick Actions
      </h2>
      <div class="flex flex-col gap-2.5">
        <button
          v-for="(action, i) in quickActions"
          :key="action.label"
          v-motion
          :initial="stagger(i, 200).initial"
          :enter="stagger(i, 200).enter"
          class="flex items-center gap-3.5 rounded-2xl border border-border/50 bg-card/60 px-4 py-3.5 text-left shadow-sm backdrop-blur-xl transition-all hover:shadow-md active:scale-[0.98]"
          @click="onQuickAction(action.to)"
        >
          <div class="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
            <component :is="action.icon" class="h-[18px] w-[18px] text-foreground" />
            <span
              v-if="action.badge > 0"
              class="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground ring-2 ring-card/80"
            >
              {{ action.badge }}
            </span>
          </div>
          <div class="min-w-0 flex-1">
            <p class="font-display text-[13px] font-semibold text-card-foreground">{{ action.label }}</p>
            <p class="mt-0.5 text-[11px] leading-snug text-muted-foreground">{{ action.desc }}</p>
          </div>
          <ChevronRight class="h-4 w-4 flex-shrink-0 text-muted-foreground/40" />
        </button>
      </div>
    </div>

    <!-- Brands carousel -->
    <div class="mt-6 px-5">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Who can contact you
        </h2>
        <button
          class="text-xs font-semibold text-accent"
          @click="router.push({ path: '/wallet', query: { filter: 'active' } })"
        >
          View all →
        </button>
      </div>

      <AsyncState
        :loading="loading"
        :error="error"
        :is-empty="carouselEmpty"
        :skeleton-rows="2"
        empty-title="No opted-in brands"
        empty-message="Brands you opt in to will appear here."
        @retry="enterpriseStore.load()"
      >
        <div
          ref="carouselTrack"
          class="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide"
        >
          <button
            v-for="(ent, i) in contactable"
            :key="ent.id"
            v-motion
            :initial="stagger(i, 280).initial"
            :enter="stagger(i, 280).enter"
            class="w-[300px] flex-shrink-0 rounded-2xl border border-border bg-card p-4 text-left shadow-card transition-all hover:shadow-elevated"
            @click="router.push(`/enterprise/${ent.id}`)"
          >
            <div class="flex items-center gap-3">
              <img
                :src="ent.logo"
                :alt="ent.name"
                class="h-14 w-14 flex-shrink-0 rounded-2xl border border-border bg-secondary object-cover p-2"
              />
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <p class="text-[15px] font-bold leading-tight text-card-foreground">{{ ent.name }}</p>
                    <p class="mt-0.5 truncate text-xs text-muted-foreground">
                      <template v-if="activeLobNames(ent).length === 0">No Consents</template>
                      <template v-else>
                        {{ activeLobNames(ent).slice(0, 2).join(", ") }}
                        <span
                          v-if="activeLobNames(ent).length > 2"
                          class="ml-1 inline-flex items-center rounded-full bg-secondary px-1.5 text-[10px] font-semibold text-muted-foreground"
                        >+{{ activeLobNames(ent).length - 2 }}</span>
                      </template>
                    </p>
                    <div
                      v-if="preferredChannels(ent).length > 0"
                      class="mt-1.5 flex flex-wrap gap-1"
                    >
                      <span
                        v-for="ch in preferredChannels(ent)"
                        :key="ch"
                        class="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >{{ ch }}</span>
                    </div>
                  </div>
                  <span class="flex-shrink-0 self-start rounded-full bg-green-500/10 px-3 py-1 text-[11px] font-semibold text-green-600">Opted-in</span>
                </div>
              </div>
            </div>
          </button>
        </div>
      </AsyncState>
    </div>
  </div>
</template>
