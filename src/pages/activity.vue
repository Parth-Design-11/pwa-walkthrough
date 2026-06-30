<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeft, User } from "lucide-vue-next";
import { useActivity } from "@/composables/useActivity";
import { useEnterpriseStore } from "@/stores/enterprises";
import AsyncState from "@/components/AsyncState.vue";
import type { ActivityAction } from "@/services/types";
import { stagger } from "@/lib/motionPresets";

const route = useRoute();
const router = useRouter();
const enterpriseId = computed(() => (route.query.enterprise as string) || null);

const { activity, loading, error, reload } = useActivity();

const enterpriseStore = useEnterpriseStore();
enterpriseStore.ensureLoaded();
const enterprise = computed(() =>
  enterpriseId.value ? enterpriseStore.getById(enterpriseId.value) : undefined
);

const items = computed(() => {
  const all = activity.value ?? [];
  return enterpriseId.value
    ? all.filter((a) => a.enterpriseId === enterpriseId.value)
    : all;
});

const isEmpty = computed(
  () => !loading.value && !error.value && items.value.length === 0
);

const actionStyles: Record<ActivityAction, { bg: string; text: string; dot: string }> = {
  "CONSENT GRANTED": { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500" },
  "CONSENT REVOKED": { bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500" },
  "CONSENT RENEWED": { bg: "bg-blue-100", text: "text-blue-700", dot: "bg-blue-500" },
  "PREFERENCE CHANGED": { bg: "bg-muted", text: "text-muted-foreground", dot: "bg-muted-foreground" },
  "CHANNEL UPDATED": { bg: "bg-purple-100", text: "text-purple-700", dot: "bg-purple-500" },
};

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/wallet");
}
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <div class="hero-gradient sticky top-0 z-50 rounded-b-3xl px-5 pb-5 pt-8 text-primary-foreground">
      <div class="flex items-center gap-3">
        <button
          class="flex-shrink-0 rounded-xl bg-primary-foreground/15 p-2 transition-all hover:bg-primary-foreground/25"
          aria-label="Go back"
          @click="goBack"
        >
          <ArrowLeft class="h-4 w-4 text-primary-foreground" />
        </button>
        <div class="min-w-0 flex-1 text-center">
          <h1 class="font-display text-lg font-bold leading-tight text-primary-foreground">
            {{ enterprise ? `${enterprise.name} Activity` : "Activity Log" }}
          </h1>
          <p class="text-[10px] text-primary-foreground/70">
            {{ enterprise ? "Full consent audit trail" : "All consent activity across enterprises" }}
          </p>
        </div>
        <div class="w-8" />
      </div>
    </div>

    <div class="mt-5 px-4">
      <AsyncState
        :loading="loading"
        :error="error"
        :is-empty="isEmpty"
        empty-title="No activity found"
        empty-message="Consent changes will be recorded here."
        @retry="reload"
      >
        <div
          v-for="(item, i) in items"
          :key="item.id"
          v-motion
          :initial="stagger(i).initial"
          :enter="stagger(i).enter"
          class="relative flex gap-3"
        >
          <div class="flex flex-col items-center pt-4">
            <div :class="['h-3 w-3 flex-shrink-0 rounded-full', actionStyles[item.action].dot]" />
            <div
              :class="['mt-1 w-px bg-border/50', i === items.length - 1 ? 'h-4' : 'flex-1']"
            />
          </div>
          <div
            :class="[
              'min-w-0 flex-1 rounded-xl border border-border/40 bg-card p-4 shadow-card',
              i !== items.length - 1 ? 'mb-3' : '',
            ]"
          >
            <div class="mb-2 flex items-center justify-between gap-2">
              <span
                :class="[
                  'rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                  actionStyles[item.action].bg,
                  actionStyles[item.action].text,
                ]"
              >{{ item.action }}</span>
              <span class="flex-shrink-0 text-[10px] text-muted-foreground">{{ item.date }}</span>
            </div>
            <div class="flex items-center gap-2">
              <img
                v-if="item.logo"
                :src="item.logo"
                :alt="item.enterprise"
                class="h-7 w-7 flex-shrink-0 rounded-lg border border-border/40 bg-secondary object-cover p-0.5"
              />
              <div class="min-w-0">
                <p class="font-display text-sm font-bold leading-tight text-card-foreground">{{ item.title }}</p>
                <p class="text-[10px] text-muted-foreground">{{ item.enterprise }}</p>
              </div>
            </div>
            <p class="mt-1.5 text-xs leading-relaxed text-muted-foreground">{{ item.description }}</p>
            <div class="mt-3 flex items-center gap-1.5 border-t border-border/40 pt-2">
              <template v-if="item.actor === 'SELF'">
                <User class="h-3 w-3 text-muted-foreground" />
                <span class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">By Self</span>
              </template>
              <template v-else>
                <img v-if="item.logo" :src="item.logo" :alt="item.enterprise" class="h-4 w-4 rounded object-cover" />
                <span class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">By {{ item.enterprise }}</span>
              </template>
            </div>
          </div>
        </div>
      </AsyncState>
    </div>
  </div>
</template>
