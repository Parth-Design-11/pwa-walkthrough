<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { ArrowLeft } from "lucide-vue-next";
import { useNotifications } from "@/composables/useNotifications";
import { isUseMock } from "@/services/mockConfig";
import AsyncState from "@/components/AsyncState.vue";
import BrandLogo from "@/components/BrandLogo.vue";

const router = useRouter();
const { notifications, loading, error, reload } = useNotifications();

const isEmpty = computed(
  () => !loading.value && !error.value && (notifications.value?.length ?? 0) === 0
);

const emptyTitle = computed(() =>
  isUseMock() ? "No notifications" : "No notifications yet"
);
const emptyMessage = computed(() =>
  isUseMock()
    ? "You're all caught up — new alerts will appear here."
    : "Notifications are not available yet. Consent alerts will appear here when the backend is ready."
);

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/design");
}
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <header
      class="hero-gradient rounded-b-3xl px-5 pb-5 pt-8 text-primary-foreground"
    >
      <div class="flex items-center gap-3">
        <button
          class="flex-shrink-0 rounded-xl bg-primary-foreground/15 p-2 transition-all hover:bg-primary-foreground/25"
          aria-label="Go back"
          @click="goBack"
        >
          <ArrowLeft class="h-4 w-4 text-primary-foreground" />
        </button>
        <div class="flex-1 text-center">
          <h1 class="font-display text-lg font-bold text-primary-foreground">
            Notifications
          </h1>
        </div>
        <div class="w-8" />
      </div>
    </header>

    <div class="mt-4 px-5">
      <AsyncState
        :loading="loading"
        :error="error"
        :is-empty="isEmpty"
        :empty-title="emptyTitle"
        :empty-message="emptyMessage"
        @retry="reload"
      >
        <div class="space-y-2.5">
          <div
            v-for="n in notifications"
            :key="n.id"
            :class="[
              'rounded-2xl border p-4 shadow-card',
              n.unread ? 'border-accent/15 bg-card' : 'border-border/40 bg-accent/5',
            ]"
          >
            <div class="flex items-start gap-3">
              <BrandLogo :src="n.logo" :name="n.title" class="mt-0.5" />
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <p
                    class="font-display text-sm font-semibold leading-tight text-card-foreground"
                  >
                    {{ n.title }}
                  </p>
                  <span
                    v-if="n.unread"
                    class="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent"
                  />
                </div>
                <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {{ n.description }}
                </p>
                <p class="mt-1.5 text-[10px] font-medium text-muted-foreground/70">
                  {{ n.time }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </AsyncState>
    </div>
  </div>
</template>
