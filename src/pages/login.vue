<script setup lang="ts">
definePageMeta({ public: true });

import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { AlertCircle, ShieldCheck } from "lucide-vue-next";
import { useBrandStore } from "@/stores/brand";
import { useAuthStore } from "@/stores/auth";
import { api } from "@/services";
import { isUseMock } from "@/services/mockConfig";
import { useAppEnv } from "@/composables/useAppEnv";
import * as walletAuth from "@/services/walletAuth";
import { WALLET_DEBUG_OTP } from "@/services/walletAuth";
import {
  InvalidPhoneError,
  OtpInvalidError,
  OtpRateLimitError,
} from "@/services/errors";
import { isValidIndianPhone, maskPhone, normalizePhoneInput } from "@/lib/phoneUtils";
import WiselyLogo from "@/components/WiselyLogo.vue";
import OtpInput from "@/components/OtpInput.vue";
import PhoneInput from "@/components/PhoneInput.vue";

import jioLogo from "@/assets/logos/jio.png";
import airtelLogo from "@/assets/logos/airtel.png";
import viLogo from "@/assets/logos/vi.png";
import tanlaLogo from "@/assets/logos/tanla.svg";

const route = useRoute();
const router = useRouter();
const brandStore = useBrandStore();
const { brand, canCycleBrand } = storeToRefs(brandStore);
const auth = useAuthStore();

type Step = "phone" | "otp";

const { useMock } = useAppEnv();

const MOCK_VALID_OTP = "123456";
const demoOtp = computed(() => (useMock.value ? MOCK_VALID_OTP : WALLET_DEBUG_OTP));
const RESEND_COOLDOWN_SEC = 30;
const bootstrapError = ref<string | null>(null);
const bootstrapping = ref(!useMock.value);

const step = ref<Step>("phone");
const phone = ref("");
/** True when a valid phone was supplied via `?phone=` on load. */
const prefilledFromUrl = ref(false);
/** User tapped "Change number" on the prefilled confirm view. */
const editingPhone = ref(false);
const otp = ref("");
const sending = ref(false);
const verifying = ref(false);
const phoneError = ref<string | null>(null);
const otpError = ref<string | null>(null);
const resendCooldown = ref(0);

const brandConfig: Record<string, { name: string; logo: string | null }> = {
  jio: { name: "Jio", logo: jioLogo },
  airtel: { name: "Airtel", logo: airtelLogo },
  vi: { name: "Vi", logo: viLogo },
  generic: { name: "Consent", logo: null },
};
const config = computed(() => brandConfig[brand.value]);
const otpFilled = computed(() => otp.value.length === 6);
const phoneValid = computed(() => isValidIndianPhone(phone.value));
const maskedPhone = computed(() => maskPhone(phone.value));
const displayPhone = computed(() => {
  if (phone.value.length !== 10) return phone.value;
  return `+91 ${phone.value.slice(0, 5)} ${phone.value.slice(5)}`;
});
/** Prefilled from URL and user has not chosen to change it. */
const showPhoneConfirm = computed(
  () => prefilledFromUrl.value && !editingPhone.value && phoneValid.value
);
const canResend = computed(() => resendCooldown.value === 0 && !sending.value);

let cooldownTimer: ReturnType<typeof setInterval> | null = null;

onMounted(async () => {
  const fromUrl = route.query.phone;
  if (typeof fromUrl === "string" && fromUrl) {
    const normalized = normalizePhoneInput(fromUrl);
    if (isValidIndianPhone(normalized)) {
      phone.value = normalized;
      prefilledFromUrl.value = true;
    } else if (normalized.length <= 10) {
      phone.value = normalized;
    }
  }

  if (useMock.value) return;

  try {
    const data = await walletAuth.bootstrap({
      tap: typeof route.query.tap === "string" ? route.query.tap : undefined,
      code: typeof route.query.code === "string" ? route.query.code : undefined,
    });
    brandStore.applyBootstrapTheme(data.brand);
  } catch (e) {
    bootstrapError.value =
      e instanceof Error ? e.message : "Could not start login session. Please refresh.";
  } finally {
    bootstrapping.value = false;
  }
});

watch(otp, () => {
  if (otpError.value) otpError.value = null;
});

watch(phone, () => {
  if (phoneError.value) phoneError.value = null;
});

function startResendCooldown() {
  resendCooldown.value = RESEND_COOLDOWN_SEC;
  if (cooldownTimer) clearInterval(cooldownTimer);
  cooldownTimer = setInterval(() => {
    resendCooldown.value -= 1;
    if (resendCooldown.value <= 0 && cooldownTimer) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
    }
  }, 1000);
}

async function handleSendOtp() {
  if (!phoneValid.value || sending.value) return;
  sending.value = true;
  phoneError.value = null;
  try {
    await api.sendOtp({ phone: phone.value });
    step.value = "otp";
    otp.value = "";
    otpError.value = null;
    startResendCooldown();
  } catch (e) {
    if (e instanceof InvalidPhoneError) {
      phoneError.value = e.message;
    } else if (e instanceof OtpRateLimitError) {
      phoneError.value = e.message;
    } else {
      phoneError.value =
        e instanceof Error ? e.message : "Something went wrong. Please try again.";
    }
  } finally {
    sending.value = false;
  }
}

async function handleResendOtp() {
  if (!canResend.value) return;
  await handleSendOtp();
}

function handleEditPhone() {
  step.value = "phone";
  editingPhone.value = true;
  otp.value = "";
  otpError.value = null;
}

function startChangePhone() {
  editingPhone.value = true;
  phoneError.value = null;
}

async function handleVerify() {
  if (!otpFilled.value || verifying.value) return;
  verifying.value = true;
  otpError.value = null;
  try {
    await auth.verifyAndLogin(phone.value, otp.value);
    router.replace("/");
  } catch (e) {
    if (e instanceof OtpInvalidError) {
      otpError.value = e.message;
    } else {
      otpError.value =
        e instanceof Error ? e.message : "Something went wrong. Please try again.";
    }
  } finally {
    verifying.value = false;
  }
}
</script>

<template>
  <div class="flex h-screen flex-col overflow-hidden bg-background">
    <!-- Top -->
    <div class="hero-gradient relative overflow-hidden rounded-b-[2rem] px-6 pb-10 pt-14 text-left">
      <div class="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary-foreground/10" />
      <div class="absolute -bottom-6 -left-6 h-20 w-20 rounded-full bg-primary-foreground/[0.08]" />

      <div class="mb-5">
        <div
          class="flex w-fit items-center gap-3"
          :class="canCycleBrand ? 'cursor-pointer' : ''"
          @click="canCycleBrand && brandStore.cycleBrand()"
        >
          <img
            v-if="config.logo"
            :src="config.logo"
            :alt="config.name"
            :class="[
              'h-14 w-14 border border-primary-foreground/20 bg-primary-foreground/15 object-contain p-1.5',
              brand === 'jio' ? 'rounded-full' : 'rounded-xl',
            ]"
          />
          <div
            v-else
            class="flex h-14 w-14 items-center justify-center rounded-xl border border-primary-foreground/20 bg-primary-foreground/15"
          >
            <WiselyLogo class="h-7 w-7" color="#ffffff" />
          </div>
          <div class="leading-none">
            <span class="block font-display text-base font-bold leading-tight text-primary-foreground">
              Consent Wallet
            </span>
            <span class="text-[11px] leading-tight text-primary-foreground/70">
              Stop spam. Stay in control.
            </span>
          </div>
        </div>
      </div>

      <h2 class="font-display text-lg font-bold leading-tight text-primary-foreground">
        <template v-if="step === 'phone'">
          <template v-if="showPhoneConfirm">
            Confirm your mobile number<br />to get started.
          </template>
          <template v-else>
            Enter your mobile number<br />to get started.
          </template>
        </template>
        <template v-else>
          Verify your number to see<br />which brands can reach you.
        </template>
      </h2>
    </div>

    <!-- Phone / OTP steps -->
    <div class="flex-1 px-6 pt-8">
      <Transition name="login-step" mode="out-in">
        <div v-if="step === 'phone'" key="phone">
          <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Mobile Number
          </p>
          <p class="mb-6 text-sm text-muted-foreground">
            <template v-if="showPhoneConfirm">
              We'll send a one-time password to this number.
            </template>
            <template v-else>
              We'll send a one-time password to confirm your number.
            </template>
          </p>

          <!-- Prefilled from ?phone= — show number + change option -->
          <div v-if="showPhoneConfirm">
            <div
              class="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-4 shadow-card"
            >
              <span class="font-display text-lg font-bold tabular-nums tracking-wide text-card-foreground">
                {{ displayPhone }}
              </span>
              <button
                type="button"
                class="shrink-0 text-xs font-semibold text-primary"
                @click="startChangePhone"
              >
                Change number
              </button>
            </div>
          </div>

          <!-- No URL phone, or user chose to change -->
          <PhoneInput
            v-else
            v-model="phone"
            autofocus
            :error="!!phoneError"
            :disabled="sending"
            @submit="handleSendOtp"
          />

          <div
            v-if="phoneError"
            role="alert"
            class="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-destructive"
          >
            <AlertCircle class="h-3.5 w-3.5 flex-shrink-0" />
            <span>{{ phoneError }}</span>
          </div>

          <button
            :disabled="!phoneValid || sending || bootstrapping"
            class="hero-gradient mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-bold text-primary-foreground shadow-card transition active:scale-[0.98] disabled:opacity-40"
            @click="handleSendOtp"
          >
            <span v-if="bootstrapping">Preparing…</span>
            <span v-else-if="sending">Sending OTP…</span>
            <span v-else>Send OTP</span>
          </button>

          <div
            v-if="bootstrapError"
            role="alert"
            class="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-destructive"
          >
            <AlertCircle class="h-3.5 w-3.5 flex-shrink-0" />
            <span>{{ bootstrapError }}</span>
          </div>
        </div>

        <div v-else key="otp">
      <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Verify OTP
      </p>
      <p class="mb-6 text-sm text-muted-foreground">
        Sent to
        <span class="font-semibold text-card-foreground">+91 {{ maskedPhone }}</span>
        <button
          class="ml-2 text-xs font-semibold text-primary"
          @click="handleEditPhone"
        >
          Edit
        </button>
      </p>

      <div class="mb-2">
        <OtpInput v-model="otp" autofocus :error="!!otpError" @complete="handleVerify" />
      </div>

      <div
        v-if="otpError"
        role="alert"
        data-testid="otp-error"
        class="mb-4 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-destructive"
      >
        <AlertCircle class="h-3.5 w-3.5 flex-shrink-0" />
        <span>{{ otpError }}</span>
      </div>
      <div v-else class="mb-4" />

      <button
        :disabled="!otpFilled || verifying"
        class="hero-gradient flex h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-bold text-primary-foreground shadow-card transition active:scale-[0.98] disabled:opacity-40"
        @click="handleVerify"
      >
        <span v-if="verifying">Verifying…</span>
        <span v-else>Verify &amp; Login</span>
      </button>

      <button
        class="mt-4 w-full text-center text-xs font-semibold transition-colors"
        :class="canResend ? 'text-primary' : 'text-muted-foreground'"
        :disabled="!canResend"
        @click="handleResendOtp"
      >
        <span v-if="resendCooldown > 0">Resend OTP in {{ resendCooldown }}s</span>
        <span v-else>Resend OTP</span>
      </button>

      <p class="mt-4 text-center text-[11px] text-muted-foreground">
        <template v-if="useMock">
          Demo: use OTP <span class="font-semibold text-card-foreground">{{ demoOtp }}</span>
          to sign in. Any other 6 digits show the error state.
        </template>
        <template v-else>
          Debug OTP <span class="font-semibold text-card-foreground">{{ demoOtp }}</span>
          when the API runs with <code class="text-[10px]">APP_DEBUG=true</code>.
        </template>
      </p>
        </div>
      </Transition>
    </div>

    <!-- Footer -->
    <div class="flex flex-col items-center gap-2 px-6 pb-8">
      <p class="flex items-center gap-1 text-[10px] text-muted-foreground">
        <ShieldCheck class="h-3 w-3" />
        Protected under DPDPA 2023 &amp; TCCCPR
      </p>
      <div class="flex items-center gap-1.5">
        <span class="text-[10px] text-muted-foreground/60">Powered by</span>
        <img :src="tanlaLogo" alt="Tanla" class="h-3.5" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-step-enter-active,
.login-step-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.login-step-enter-from {
  opacity: 0;
  transform: translateX(12px);
}
.login-step-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}
</style>
