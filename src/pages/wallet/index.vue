<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { Search, History, X, SlidersHorizontal } from "lucide-vue-next";
import { useEnterpriseStore } from "@/stores/enterprises";
import { useDndStatus } from "@/composables/useDndStatus";
import { useConsentCategories } from "@/composables/useConsentCategories";
import { isUseMock } from "@/services/mockConfig";
import AsyncState from "@/components/AsyncState.vue";
import BottomSheet from "@/components/BottomSheet.vue";
import { stagger } from "@/lib/motionPresets";
import type { ConsentStatus, Enterprise } from "@/services/types";

type Filter = "all" | "pending" | "active" | "revoked";

const route = useRoute();
const router = useRouter();

const enterpriseStore = useEnterpriseStore();
const { enterprises, loading, error } = storeToRefs(enterpriseStore);
const { isNotInDnd } = useDndStatus();
const { categories, reload: reloadCategories } = useConsentCategories();
onMounted(() => {
  void enterpriseStore.ensureLoaded();
  void reloadCategories();
});

const statusOrder = computed<Record<string, number>>(() => {
  const order: Record<string, number> = { pending: 0, active: 1, revoked: 2 };
  if (isUseMock()) order.expiring = 1;
  return order;
});
const statusBadgeStyle: Record<ConsentStatus, string> = {
  active: "bg-green-500/10 text-green-600",
  expiring: "bg-amber-500/10 text-amber-600",
  pending: "bg-amber-500/10 text-amber-600",
  revoked: "bg-red-500/10 text-red-600",
};

const initialFilter = (route.query.filter as Filter) || "all";
const filter = ref<Filter>(
  ["all", "pending", "active", "revoked"].includes(initialFilter)
    ? initialFilter
    : "all"
);
const search = ref("");
const showSearch = ref(false);
const showFilters = ref(false);
const selectedIndustries = ref<string[]>([]);
const selectedChannels = ref<string[]>([]);
const draftIndustries = ref<string[]>([]);
const draftChannels = ref<string[]>([]);

interface ComputedEnterprise extends Enterprise {
  preferredChannels: string[];
  activeLobNames: string[];
}

const computedList = computed<ComputedEnterprise[]>(() =>
  enterprises.value.map((ent) => {
    const allLobs = ent.brands.flatMap((b) => b.lobs);
    const activeLobs = allLobs.filter((l) => l.consentEnabled);
    return {
      ...ent,
      preferredChannels: [...new Set(activeLobs.flatMap((l) => l.preferredChannels))],
      activeLobNames: activeLobs.map((l) => l.name),
    };
  })
);

const allIndustries = computed(() => {
  if (!isUseMock() && categories.value?.length) {
    return categories.value.map((c) => c.name).sort();
  }
  return [...new Set(enterprises.value.map((e) => e.industry))].sort();
});
const allChannels = computed(() => {
  const set = new Set<string>();
  enterprises.value.forEach((e) =>
    e.brands.flatMap((b) => b.lobs).forEach((l) =>
      l.availableChannels.forEach((c) => set.add(c))
    )
  );
  return [...set].sort();
});

const activeFilterCount = computed(
  () => selectedIndustries.value.length + selectedChannels.value.length
);

function matchesIndustry(ent: Enterprise, selected: string[]): boolean {
  if (selected.length === 0) return true;
  if (selected.includes(ent.industry)) return true;
  const haystack = `${ent.name} ${ent.industry}`.toLowerCase();
  return selected.some((cat) => haystack.includes(cat.toLowerCase()));
}

function toggleDraftChannel(ch: string) {
  draftChannels.value = draftChannels.value.includes(ch)
    ? draftChannels.value.filter((c) => c !== ch)
    : [...draftChannels.value, ch];
}
function toggleDraftIndustry(ind: string) {
  draftIndustries.value = draftIndustries.value.includes(ind)
    ? draftIndustries.value.filter((i) => i !== ind)
    : [...draftIndustries.value, ind];
}

function openFilters() {
  draftIndustries.value = [...selectedIndustries.value];
  draftChannels.value = [...selectedChannels.value];
  showFilters.value = true;
}

function closeFilters() {
  showFilters.value = false;
}

function applyFilters() {
  selectedIndustries.value = [...draftIndustries.value];
  selectedChannels.value = [...draftChannels.value];
  closeFilters();
}

function clearAllFilters() {
  draftIndustries.value = [];
  draftChannels.value = [];
}

/** Pending consents are hidden when subscriber DND is `NotInDnd` (OpenAPI `dnd_type` 4). */
const visibleList = computed(() =>
  isNotInDnd.value
    ? computedList.value.filter((e) => e.status !== "pending")
    : computedList.value
);

const filters = computed(() => {
  const items = [
    { key: "all" as Filter, label: "All", count: visibleList.value.length },
    {
      key: "pending" as Filter,
      label: "Pending",
      count: visibleList.value.filter((e) => e.status === "pending").length,
    },
    {
      key: "active" as Filter,
      label: "Opted-in",
      count: visibleList.value.filter((e) => e.status === "active").length,
    },
    {
      key: "revoked" as Filter,
      label: "Opted-out",
      count: visibleList.value.filter((e) => e.status === "revoked").length,
    },
  ];
  return isNotInDnd.value ? items.filter((f) => f.key !== "pending") : items;
});

watch(
  isNotInDnd,
  (notIn) => {
    if (notIn && filter.value === "pending") filter.value = "all";
  },
  { immediate: true }
);

const filtered = computed(() =>
  visibleList.value
    .filter((e) => {
      if (filter.value !== "all" && e.status !== filter.value) return false;
      if (search.value && !e.name.toLowerCase().includes(search.value.toLowerCase())) return false;
      if (selectedIndustries.value.length > 0 && !matchesIndustry(e, selectedIndustries.value)) return false;
      if (
        selectedChannels.value.length > 0 &&
        !selectedChannels.value.some((ch) => e.preferredChannels.includes(ch))
      )
        return false;
      return true;
    })
    .sort((a, b) => (statusOrder.value[a.status] ?? 99) - (statusOrder.value[b.status] ?? 99))
);

const isEmpty = computed(() => !loading.value && !error.value && filtered.value.length === 0);
const emptyMessage = computed(() => {
  switch (filter.value) {
    case "pending":
      return "No records pending";
    case "active":
      return "No opted-in records";
    case "revoked":
      return "No opted-out records";
    default:
      return "No records found";
  }
});
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <!-- Header -->
    <div class="hero-gradient sticky top-0 z-50 rounded-b-3xl px-5 pb-6 pt-8 text-primary-foreground">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight">My Wallet</h1>
          <p class="mt-1 text-sm text-primary-foreground/70">Manage your consents</p>
        </div>
        <div class="flex gap-2">
          <button
            :class="[
              'rounded-xl p-2.5 transition-all',
              showSearch
                ? 'bg-primary-foreground text-accent'
                : 'bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25',
            ]"
            aria-label="Toggle search"
            @click="showSearch = !showSearch"
          >
            <X v-if="showSearch" class="h-4 w-4" />
            <Search v-else class="h-4 w-4" />
          </button>
          <button
            class="rounded-xl bg-primary-foreground/15 p-2.5 text-primary-foreground transition-all hover:bg-primary-foreground/25"
            aria-label="Activity history"
            @click="router.push('/activity')"
          >
            <History class="h-4 w-4" />
          </button>
        </div>
      </div>
      <div v-if="showSearch" class="overflow-hidden">
        <input
          v-model="search"
          placeholder="Search enterprises..."
          class="mt-4 h-11 w-full rounded-xl border border-primary-foreground/20 bg-primary-foreground/15 px-4 text-sm text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none"
        />
      </div>
    </div>

    <!-- Filter chips -->
    <div class="sticky top-0 z-20 flex items-center gap-2 overflow-x-auto bg-background px-5 pb-2 pt-4 scrollbar-hide">
      <button
        :class="[
          'relative flex-shrink-0 rounded-full p-2 transition-all',
          activeFilterCount > 0
            ? 'bg-foreground text-background'
            : 'border border-border bg-card text-muted-foreground hover:text-foreground',
        ]"
        aria-label="Advanced filters"
        @click="openFilters"
      >
        <SlidersHorizontal class="h-3.5 w-3.5" />
        <span
          v-if="activeFilterCount > 0"
          class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground"
        >{{ activeFilterCount }}</span>
      </button>
      <button
        v-for="f in filters"
        :key="f.key"
        :class="[
          'flex-shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all',
          filter === f.key
            ? 'bg-foreground text-background'
            : 'border border-border bg-card text-muted-foreground hover:text-foreground',
        ]"
        @click="filter = f.key"
      >
        {{ f.label }} ({{ f.count }})
      </button>
    </div>

    <BottomSheet
      :open="showFilters"
      title="Filters"
      description="Narrow your wallet by channel and industry"
      max-height="80vh"
      @close="closeFilters"
    >
      <div class="space-y-5 overflow-y-auto px-5 pb-4">
        <div>
          <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Channel</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="ch in allChannels"
              :key="ch"
              :class="[
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                draftChannels.includes(ch)
                  ? 'border-transparent bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              ]"
              @click="toggleDraftChannel(ch)"
            >
              {{ ch }}
            </button>
          </div>
        </div>
        <div>
          <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Industry</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="ind in allIndustries"
              :key="ind"
              :class="[
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                draftIndustries.includes(ind)
                  ? 'border-transparent bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              ]"
              @click="toggleDraftIndustry(ind)"
            >
              {{ ind }}
            </button>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="flex flex-col gap-2">
          <button
            class="h-11 w-full rounded-xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90"
            @click="applyFilters"
          >
            Apply
          </button>
          <button
            class="h-11 w-full rounded-xl text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            @click="clearAllFilters"
          >
            Clear all
          </button>
        </div>
      </template>
    </BottomSheet>

    <!-- List -->
    <div class="mt-3 px-5">
      <AsyncState
        :loading="loading"
        :error="error"
        :is-empty="isEmpty"
        empty-title="Nothing here"
        :empty-message="emptyMessage"
        @retry="enterpriseStore.load()"
      >
        <div class="space-y-3">
        <button
          v-for="(ent, i) in filtered"
          :key="ent.id"
          v-motion
          :initial="stagger(i).initial"
          :enter="stagger(i).enter"
          class="w-full rounded-2xl border border-border bg-card p-4 text-left shadow-card transition-all hover:border-foreground/10 hover:shadow-elevated"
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
                    <template v-if="ent.activeLobNames.length === 0">No Consents</template>
                    <template v-else>
                      {{ ent.activeLobNames.slice(0, 2).join(", ") }}
                      <span
                        v-if="ent.activeLobNames.length > 2"
                        class="ml-1 inline-flex items-center rounded-full bg-secondary px-1.5 text-[10px] font-semibold text-muted-foreground"
                      >+{{ ent.activeLobNames.length - 2 }}</span>
                    </template>
                  </p>
                  <div v-if="ent.preferredChannels.length > 0" class="mt-1.5 flex flex-wrap gap-1">
                    <span
                      v-for="ch in ent.preferredChannels"
                      :key="ch"
                      class="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >{{ ch }}</span>
                  </div>
                </div>
                <span
                  :class="[
                    'flex-shrink-0 self-start rounded-full px-3 py-1 text-[11px] font-semibold',
                    statusBadgeStyle[ent.status] ?? statusBadgeStyle.active,
                  ]"
                >{{ ent.statusLabel }}</span>
              </div>
            </div>
          </div>
        </button>
        </div>
      </AsyncState>
    </div>
  </div>
</template>
