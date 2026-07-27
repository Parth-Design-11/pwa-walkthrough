<script setup lang="ts">
definePageMeta({ layout: "wallet" });

import { ref, computed, onMounted, reactive } from "vue";
import { useRoute } from "vue-router";
import { Search, X, ChevronLeft, Filter } from "lucide-vue-next";
import WalletIcon from "@/components/wallet/WalletIcon.vue";
import WalletPageHeader from "@/components/wallet/WalletPageHeader.vue";
import ConsentStatusBadge from "@/components/wallet/ConsentStatusBadge.vue";
import ConsentDetailPanel from "@/components/wallet/ConsentDetailPanel.vue";
import { useWalletContext } from "@/composables/useWalletContext";
import { consents, savedViews, channelList, type WalletConsent } from "@/data/walletMock";

const route = useRoute();
const { globalSearch } = useWalletContext();

/** Reactive working copy so actions in the detail panel update the list live. */
const items = reactive(consents.map((c) => ({ ...c, channels: { ...c.channels } })));

const activeView = ref((route.query.view as string) || "all");
const localSearch = ref("");
const selectedId = ref<string | null>(null);
const showFiltersSheet = ref(false);

onMounted(() => {
  if (route.query.q) {
    localSearch.value = String(route.query.q);
    globalSearch.value = String(route.query.q);
  }
});

const query = computed(() => (globalSearch.value || localSearch.value).trim().toLowerCase());

const currentView = computed(() => savedViews.find((v) => v.id === activeView.value) ?? savedViews[0]);

function matchesQuery(c: WalletConsent) {
  if (!query.value) return true;
  const hay = [
    c.enterprise, c.enterpriseLegal, c.brand, c.lob, c.industry,
    c.purpose, c.status, ...c.senderIds,
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(query.value);
}

const filtered = computed(() => items.filter((c) => currentView.value.predicate(c) && matchesQuery(c)));

/** Group filtered consents by enterprise. */
const grouped = computed(() => {
  const groups: Record<string, WalletConsent[]> = {};
  for (const c of filtered.value) {
    (groups[c.enterprise] ??= []).push(c);
  }
  return Object.entries(groups).map(([enterprise, list]) => ({ enterprise, list }));
});

const selected = computed(() => items.find((c) => c.id === selectedId.value) ?? null);

function select(id: string) {
  selectedId.value = id;
}
function pickView(id: string) {
  activeView.value = id;
  showFiltersSheet.value = false;
}
</script>

<template>
  <div>
    <WalletPageHeader eyebrow="Your wallet" title="My Consents">
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-semibold text-foreground lg:hidden"
        @click="showFiltersSheet = true"
      >
        <Filter class="h-4 w-4" /> Views
      </button>
    </WalletPageHeader>

    <div class="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <!-- Filters / saved views -->
      <aside class="hidden lg:block">
        <div class="sticky top-24 space-y-1">
          <p class="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Saved views</p>
          <button
            v-for="v in savedViews"
            :key="v.id"
            type="button"
            :class="[
              'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors',
              activeView === v.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            ]"
            @click="pickView(v.id)"
          >
            <WalletIcon :name="v.icon" class="h-4 w-4 flex-shrink-0" />
            <span class="flex-1">{{ v.label }}</span>
            <span class="text-xs tabular-nums text-muted-foreground/70">
              {{ items.filter((c) => v.predicate(c)).length }}
            </span>
          </button>
        </div>
      </aside>

      <!-- List + detail -->
      <div class="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <!-- List -->
        <div>
          <div class="mb-3 flex items-center gap-2 rounded-xl border border-border bg-card px-3">
            <Search class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <input
              v-model="localSearch"
              placeholder="Search within my consents"
              class="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button v-if="localSearch" aria-label="Clear" @click="localSearch = ''">
              <X class="h-4 w-4 text-muted-foreground" />
            </button>
          </div>

          <div v-if="filtered.length === 0" class="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <p class="font-display text-sm font-bold text-foreground">No matching consent</p>
            <p class="mt-1 text-sm text-muted-foreground">
              We could not find this in your consent history. Try a different view, or search Discover for a new opt-in.
            </p>
          </div>

          <div v-else class="space-y-5">
            <div v-for="group in grouped" :key="group.enterprise">
              <p class="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {{ group.enterprise }}
              </p>
              <div class="space-y-2">
                <button
                  v-for="c in group.list"
                  :key="c.id"
                  type="button"
                  :class="[
                    'w-full rounded-2xl border bg-card p-4 text-left shadow-sm transition-all hover:shadow-card',
                    selectedId === c.id ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-foreground/10',
                  ]"
                  @click="select(c.id)"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <p class="truncate font-display text-sm font-bold text-foreground">{{ c.brand }}</p>
                      <p class="truncate text-xs text-muted-foreground">{{ c.lob }}</p>
                    </div>
                    <ConsentStatusBadge :status="c.status" size="sm" />
                  </div>
                  <div class="mt-2.5 flex flex-wrap gap-1">
                    <span
                      v-for="ch in channelList(c.channels).filter((x) => x.on)"
                      :key="ch.label"
                      class="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground"
                    >{{ ch.label }}</span>
                    <span
                      v-if="channelList(c.channels).every((x) => !x.on)"
                      class="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >No active channels</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Detail (desktop) -->
        <div class="hidden xl:block">
          <div class="sticky top-24 h-[calc(100vh-8rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <ConsentDetailPanel v-if="selected" :consent="selected" />
            <div v-else class="flex h-full flex-col items-center justify-center p-8 text-center">
              <p class="font-display text-sm font-bold text-foreground">Select a consent</p>
              <p class="mt-1 text-sm text-muted-foreground">Choose a record to see its full details, evidence and available actions.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail (mobile / tablet slide-over) -->
    <Transition name="slideover">
      <div v-if="selected" class="fixed inset-0 z-50 xl:hidden">
        <div class="absolute inset-0 bg-foreground/40 backdrop-blur-sm" @click="selectedId = null" />
        <div class="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-elevated">
          <button
            type="button"
            class="flex items-center gap-1.5 border-b border-border px-4 py-3 text-sm font-semibold text-foreground"
            @click="selectedId = null"
          >
            <ChevronLeft class="h-4 w-4" /> Back to list
          </button>
          <div class="min-h-0 flex-1">
            <ConsentDetailPanel :consent="selected" />
          </div>
        </div>
      </div>
    </Transition>

    <!-- Views sheet (mobile) -->
    <Transition name="slideover">
      <div v-if="showFiltersSheet" class="fixed inset-0 z-50 lg:hidden">
        <div class="absolute inset-0 bg-foreground/40 backdrop-blur-sm" @click="showFiltersSheet = false" />
        <div class="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-border bg-card p-5">
          <p class="mb-3 font-display text-base font-bold text-foreground">Saved views</p>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="v in savedViews"
              :key="v.id"
              type="button"
              :class="[
                'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium',
                activeView === v.id ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground',
              ]"
              @click="pickView(v.id)"
            >
              <WalletIcon :name="v.icon" class="h-4 w-4" />
              {{ v.label }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.slideover-enter-active,
.slideover-leave-active {
  transition: opacity 0.2s ease;
}
.slideover-enter-from,
.slideover-leave-to {
  opacity: 0;
}
</style>
