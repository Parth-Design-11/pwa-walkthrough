<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { X, Check, ShieldQuestion } from "lucide-vue-next";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: "close"): void }>();

const consentReasons = [
  "I do not recognise this consent",
  "I did not provide this permission",
  "The enterprise is incorrect",
  "The brand is incorrect",
  "The line of business is incorrect",
  "The consent terms are broader than expected",
  "The evidence does not match what I agreed to",
];
const commReasons = [
  "I received communication without consent",
  "I received communication after revocation",
  "The enterprise used an unapproved channel",
  "The enterprise contacted me outside my preferred time",
  "The enterprise exceeded my frequency preference",
  "The communication appears fraudulent or misleading",
];
const outcomes = [
  "Revoke this consent",
  "Remove the claimed consent",
  "Correct enterprise, brand or LOB details",
  "Ask the enterprise for evidence",
  "Stop a communication channel",
  "Explain why the communication was permitted",
  "Escalate the matter",
];

const step = ref(1);
const kind = ref<"Consent" | "Communication">("Consent");
const reason = ref("");
const outcome = ref("");
const permission = ref("Report and revoke");
const generatedRef = ref("");

const reasons = computed(() => (kind.value === "Consent" ? consentReasons : commReasons));

watch(
  () => props.open,
  (o) => {
    if (o) {
      step.value = 1;
      kind.value = "Consent";
      reason.value = "";
      outcome.value = "";
      permission.value = "Report and revoke";
    }
  }
);

function next() {
  if (step.value < 3) step.value += 1;
}
function submit() {
  generatedRef.value = `RPT-${Math.floor(4000 + Math.random() * 900)}`;
  step.value = 4;
}
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div
        v-if="open"
        class="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center"
        @click.self="emit('close')"
      >
        <div class="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-elevated sm:rounded-3xl">
          <div class="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 class="font-display text-lg font-bold text-foreground">
              {{ step === 4 ? "Report submitted" : "Report something" }}
            </h3>
            <button type="button" class="rounded-lg p-1 text-muted-foreground hover:bg-muted" aria-label="Close" @click="emit('close')">
              <X class="h-5 w-5" />
            </button>
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto p-5">
            <!-- Step 1: what is wrong -->
            <div v-if="step === 1">
              <p class="mb-3 text-sm font-semibold text-foreground">What would you like to report?</p>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="k in (['Consent','Communication'] as const)"
                  :key="k"
                  type="button"
                  :class="['rounded-xl border px-4 py-3 text-left text-sm font-medium', kind === k ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground']"
                  @click="kind = k; reason = ''"
                >
                  {{ k === 'Consent' ? 'A consent' : 'A communication' }}
                </button>
              </div>
              <p class="mb-2 mt-4 text-sm font-semibold text-foreground">What is wrong?</p>
              <div class="space-y-1.5">
                <label
                  v-for="r in reasons"
                  :key="r"
                  :class="['flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm', reason === r ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground']"
                >
                  <input v-model="reason" type="radio" :value="r" class="accent-primary" />
                  {{ r }}
                </label>
              </div>
            </div>

            <!-- Step 2: outcome -->
            <div v-else-if="step === 2">
              <p class="mb-2 text-sm font-semibold text-foreground">What outcome do you expect?</p>
              <div class="space-y-1.5">
                <label
                  v-for="o in outcomes"
                  :key="o"
                  :class="['flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm', outcome === o ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground']"
                >
                  <input v-model="outcome" type="radio" :value="o" class="accent-primary" />
                  {{ o }}
                </label>
              </div>
            </div>

            <!-- Step 3: permission handling -->
            <div v-else-if="step === 3">
              <div class="mb-4 flex items-start gap-2 rounded-xl bg-muted/60 px-4 py-3">
                <ShieldQuestion class="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <p class="text-sm leading-relaxed text-foreground">
                  Reporting flags this for review. It does not automatically stop communication unless you choose to.
                </p>
              </div>
              <p class="mb-2 text-sm font-semibold text-foreground">While it is reviewed:</p>
              <div class="space-y-1.5">
                <label
                  v-for="p in ['Report and revoke', 'Report without changing permission', 'Report and temporarily suspend']"
                  :key="p"
                  :class="['flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm', permission === p ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground']"
                >
                  <input v-model="permission" type="radio" :value="p" class="accent-primary" />
                  {{ p }}
                </label>
              </div>
            </div>

            <!-- Step 4: confirmation -->
            <div v-else class="text-center">
              <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
                <Check class="h-7 w-7 text-success" />
              </div>
              <p class="mt-4 font-display text-base font-bold text-foreground">Your report was submitted</p>
              <p class="mt-1 text-sm text-muted-foreground">Reference <span class="font-semibold text-foreground">{{ generatedRef }}</span></p>
              <div class="mt-4 space-y-2 rounded-xl border border-border bg-background p-4 text-left text-sm">
                <p><span class="text-muted-foreground">Type:</span> <span class="font-medium text-foreground">{{ kind }}</span></p>
                <p><span class="text-muted-foreground">Reason:</span> <span class="font-medium text-foreground">{{ reason }}</span></p>
                <p><span class="text-muted-foreground">Expected outcome:</span> <span class="font-medium text-foreground">{{ outcome || '—' }}</span></p>
                <p><span class="text-muted-foreground">Permission:</span> <span class="font-medium text-foreground">{{ permission }}</span></p>
              </div>
              <p class="mt-3 text-xs text-muted-foreground">Next step: the enterprise will be asked to respond. You can track progress in Reports.</p>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between gap-2 border-t border-border px-5 py-4">
            <span v-if="step < 4" class="text-xs text-muted-foreground">Step {{ step }} of 3</span>
            <span v-else />
            <div class="flex gap-2">
              <button
                v-if="step > 1 && step < 4"
                type="button"
                class="h-10 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted"
                @click="step -= 1"
              >
                Back
              </button>
              <button
                v-if="step < 3"
                type="button"
                :disabled="step === 1 && !reason"
                class="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                @click="next"
              >
                Continue
              </button>
              <button
                v-else-if="step === 3"
                type="button"
                class="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                @click="submit"
              >
                Submit report
              </button>
              <button
                v-else
                type="button"
                class="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                @click="emit('close')"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s ease;
}
.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}
</style>
