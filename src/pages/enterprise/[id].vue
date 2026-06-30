<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { ArrowLeft, History, Ban, ShieldCheck } from "lucide-vue-next";
import { toast } from "vue-sonner";
import { useEnterpriseStore } from "@/stores/enterprises";
import AsyncState from "@/components/AsyncState.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import EnterpriseBrandSection from "@/components/EnterpriseBrandSection.vue";
import ManageChannelsSheet from "@/components/ManageChannelsSheet.vue";
import LobDetailSheet from "@/components/LobDetailSheet.vue";
import type { Channel } from "@/services/types";
import { hasAnyActiveLob, findLobName } from "@/lib/consentLogic";
import { stagger } from "@/lib/motionPresets";
import { OptOutLimitError } from "@/services/errors";

function isOptOutLimitError(e: unknown): e is OptOutLimitError {
  return e instanceof OptOutLimitError || (e as Error)?.name === "OptOutLimitError";
}

const route = useRoute();
const router = useRouter();
const id = computed(() => route.params.id as string);

const store = useEnterpriseStore();
const { loading, error, enterprises } = storeToRefs(store);
onMounted(() => store.ensureLoaded());

const enterprise = computed(() => store.getById(id.value));

const sortedBrands = computed(() => {
  const ent = enterprise.value;
  if (!ent) return [];
  return [...ent.brands].sort((a, b) => {
    const aIssues = a.lobs.some((l) => !l.consentEnabled);
    const bIssues = b.lobs.some((l) => !l.consentEnabled);
    if (aIssues && !bIssues) return -1;
    if (!aIssues && bIssues) return 1;
    return 0;
  });
});

const allRevoked = computed(
  () =>
    !!enterprise.value &&
    enterprise.value.brands.every((b) => b.lobs.every((l) => !l.consentEnabled))
);

// Dialog state
const confirmRevokeAll = ref(false);
const confirmApproveAll = ref(false);
const confirmBrandRevoke = ref<string | null>(null);
const confirmLobToggle = ref<string | null>(null);
const manageChannelsLobId = ref<string | null>(null);
const viewLobDetailId = ref<string | null>(null);
const busy = ref(false);

const toggleLob = computed(() =>
  confirmLobToggle.value
    ? enterprise.value?.brands
        .flatMap((b) => b.lobs)
        .find((l) => l.id === confirmLobToggle.value)
    : undefined
);
const isRevokingLob = computed(() => !!toggleLob.value?.consentEnabled);

const manageChannelsLob = computed(() =>
  manageChannelsLobId.value
    ? enterprise.value?.brands
        .flatMap((b) => b.lobs)
        .find((l) => l.id === manageChannelsLobId.value)
    : undefined
);

const hasActiveLobs = computed(
  () => !!enterprise.value && hasAnyActiveLob(enterprise.value)
);

// Deep link: ?grant=<lobId> auto-opens the grant prompt for that LOB.
watch(
  [() => route.query.grant, enterprise],
  ([grant, ent]) => {
    if (!grant || !ent) return;
    const lob = ent.brands.flatMap((b) => b.lobs).find((l) => l.id === grant);
    if (lob && !lob.consentEnabled) confirmLobToggle.value = String(grant);
    const q = { ...route.query };
    delete q.grant;
    router.replace({ query: q });
  },
  { immediate: true }
);

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/wallet");
}

async function run(label: string, action: () => Promise<void>): Promise<boolean> {
  busy.value = true;
  try {
    await action();
    toast.success(label);
    return true;
  } catch (e) {
    if (isOptOutLimitError(e)) {
      const name =
        e.lobIds.length === 1
          ? findLobName(enterprises.value, e.lobIds[0])
          : `${e.lobIds.length} business lines`;
      toast.error(
        `You can only opt out of ${name} once per day. Try again tomorrow.`
      );
    } else {
      toast.error("Something went wrong. Please try again.");
    }
    return false;
  } finally {
    busy.value = false;
  }
}

async function onConfirmLobToggle(reasonId?: string, channels?: Channel[]) {
  const lob = toggleLob.value;
  if (!lob) return;
  const revoking = lob.consentEnabled;
  const ok = await run(
    revoking ? `Opted out of ${lob.name}` : `Opted in to ${lob.name}`,
    () =>
      revoking
        ? store.revokeLob(lob.id, reasonId)
        : store.grantLob(lob.id, channels ?? ["SMS"])
  );
  if (ok) confirmLobToggle.value = null;
}

async function onManageChannelsSave(channels: Channel[]) {
  const lobId = manageChannelsLobId.value;
  if (!lobId) return;
  const ok = await run("Channel preferences updated", async () => {
    await store.updateChannels(lobId, channels);
  });
  if (ok) manageChannelsLobId.value = null;
}

function onManageChannelsOptOut() {
  const lobId = manageChannelsLobId.value;
  if (!lobId) return;
  manageChannelsLobId.value = null;
  confirmLobToggle.value = lobId;
}

function onToggleLob(lobId: string) {
  const lob = enterprise.value?.brands
    .flatMap((b) => b.lobs)
    .find((l) => l.id === lobId);
  if (!lob) return;
  confirmLobToggle.value = lobId;
}

async function onConfirmBrandRevoke(reasonId?: string) {
  const brandId = confirmBrandRevoke.value;
  if (!brandId) return;
  const ok = await run("All consents opted out for this brand", () =>
    store.revokeBrand(brandId, reasonId)
  );
  if (ok) confirmBrandRevoke.value = null;
}

async function onRevokeAll(reasonId?: string) {
  const ent = enterprise.value;
  if (!ent) return;
  const ok = await run(`All consents opted out for ${ent.name}`, () =>
    store.setEnterpriseConsent(ent.id, false, reasonId)
  );
  if (ok) confirmRevokeAll.value = false;
}

async function onApproveAll() {
  const ent = enterprise.value;
  if (!ent) return;
  const ok = await run(`All consents opted in for ${ent.name}`, () =>
    store.setEnterpriseConsent(ent.id, true)
  );
  if (ok) confirmApproveAll.value = false;
}
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <AsyncState
      :loading="loading"
      :error="error"
      :is-empty="!loading && !error && !enterprise"
      empty-title="Enterprise not found"
      empty-message="We couldn't find this enterprise."
      @retry="store.load()"
    >
      <template v-if="enterprise">
        <!-- Header -->
        <header class="hero-gradient rounded-b-3xl px-5 pb-5 pt-8 text-primary-foreground">
          <div class="flex items-center gap-3">
            <button
              class="flex-shrink-0 rounded-xl bg-primary-foreground/15 p-2 transition-all hover:bg-primary-foreground/25"
              aria-label="Go back"
              @click="goBack"
            >
              <ArrowLeft class="h-4 w-4 text-primary-foreground" />
            </button>
            <div class="flex min-w-0 flex-1 items-center gap-3">
              <img
                :src="enterprise.logo"
                :alt="enterprise.name"
                class="h-14 w-14 flex-shrink-0 rounded-xl border border-primary-foreground/20 bg-primary-foreground/15 object-cover p-2"
              />
              <div class="min-w-0 space-y-0">
                <h1 class="truncate font-display text-lg font-bold leading-tight text-primary-foreground">
                  {{ enterprise.name }}
                </h1>
                <span class="text-xs leading-tight text-primary-foreground/70">
                  Consent across {{ enterprise.brands.length }} brands
                </span>
              </div>
            </div>
            <button
              class="flex-shrink-0 rounded-xl bg-primary-foreground/15 p-2 transition-all hover:bg-primary-foreground/25"
              aria-label="Activity history"
              @click="router.push({ path: '/activity', query: { enterprise: id } })"
            >
              <History class="h-4 w-4 text-primary-foreground" />
            </button>
          </div>
        </header>

        <!-- Brands -->
        <div class="mt-6 px-4">
          <div class="space-y-4">
            <div
              v-for="(brand, i) in sortedBrands"
              :key="brand.id"
              v-motion
              :initial="stagger(i).initial"
              :enter="stagger(i).enter"
            >
            <EnterpriseBrandSection
              :brand="brand"
              @toggle-lob="onToggleLob"
              @manage-channels="manageChannelsLobId = $event"
              @view-lob-detail="viewLobDetailId = $event"
              @revoke-brand="confirmBrandRevoke = $event"
            />
            </div>
          </div>
        </div>

        <!-- Bulk action -->
        <div class="mt-6 flex justify-center px-5">
          <button
            v-if="allRevoked"
            class="flex h-10 items-center gap-1.5 rounded-xl border border-green-500/30 bg-card px-5 font-display text-xs font-semibold uppercase tracking-wider text-green-600 shadow-card active:scale-[0.98]"
            @click="confirmApproveAll = true"
          >
            <ShieldCheck class="h-3.5 w-3.5" /> Opt-in all
          </button>
          <button
            v-else-if="hasActiveLobs"
            class="flex h-10 items-center gap-1.5 rounded-xl border border-destructive/30 bg-card px-5 font-display text-xs font-semibold uppercase tracking-wider text-destructive shadow-card active:scale-[0.98]"
            @click="confirmRevokeAll = true"
          >
            <Ban class="h-3.5 w-3.5" /> Opt-out all
          </button>
        </div>

        <!-- Dialogs -->
        <ConfirmDialog
          :open="confirmRevokeAll"
          title="Opt-out of All Consents?"
          :description="`This will stop ${enterprise.name} from sending you any updates.`"
          confirm-label="Opt-out All"
          variant="destructive"
          show-reasons
          :busy="busy"
          @confirm="onRevokeAll"
          @cancel="confirmRevokeAll = false"
        />
        <ConfirmDialog
          :open="confirmApproveAll"
          title="Opt-in to All Consents?"
          :description="`This will allow ${enterprise.name} to send you updates across all business lines.`"
          confirm-label="Opt-in All"
          variant="success"
          :busy="busy"
          @confirm="onApproveAll"
          @cancel="confirmApproveAll = false"
        />
        <ConfirmDialog
          :open="!!confirmBrandRevoke"
          title="Opt-out of Brand Consents?"
          description="All Businesses (LOBs) under this brand will have their consent opted out."
          confirm-label="Opt-out"
          variant="destructive"
          show-reasons
          :busy="busy"
          @confirm="onConfirmBrandRevoke"
          @cancel="confirmBrandRevoke = null"
        />
        <ConfirmDialog
          :open="!!confirmLobToggle"
          :title="isRevokingLob ? 'Opt-out of Consent?' : 'Opt-in to Consent'"
          :description="
            isRevokingLob
              ? 'You will lose out on promotions from this business line'
              : 'Select the channels you wish to receive communication from'
          "
          :confirm-label="isRevokingLob ? 'Opt-out' : 'Yes, Opt-in Selected'"
          :variant="isRevokingLob ? 'destructive' : 'success'"
          :show-reasons="isRevokingLob"
          :show-channels="!isRevokingLob"
          :available-channels="toggleLob?.availableChannels ?? []"
          :busy="busy"
          @confirm="onConfirmLobToggle"
          @cancel="confirmLobToggle = null"
        />
        <ManageChannelsSheet
          :open="!!manageChannelsLobId"
          :lob="manageChannelsLob ?? null"
          :busy="busy"
          @save="onManageChannelsSave"
          @opt-out="onManageChannelsOptOut"
          @close="manageChannelsLobId = null"
        />
        <LobDetailSheet
          :open="!!viewLobDetailId"
          :lob-id="viewLobDetailId"
          :enterprises="enterprises"
          @close="viewLobDetailId = null"
          @opt-in="onToggleLob"
          @opt-out="onToggleLob"
        />
      </template>
    </AsyncState>
  </div>
</template>
