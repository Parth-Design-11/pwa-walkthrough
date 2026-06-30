<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import {
  Globe,
  Bell,
  ChevronRight,
  AlertTriangle,
  HelpCircle,
  LogOut,
  History,
  User,
  Phone,
  Check,
  X,
  Search,
  Pencil,
  Mail,
  ShieldCheck,
  Smartphone,
  Share,
} from "lucide-vue-next";
import { toast } from "vue-sonner";
import { useAuthStore } from "@/stores/auth";
import OtpInput from "@/components/OtpInput.vue";
import BottomSheet from "@/components/BottomSheet.vue";
import { useInstallNudge } from "@/composables/useInstallNudge";
import { usePwaInstall } from "@/composables/usePwaInstall";
import { isUseMock } from "@/services/mockConfig";
import tanlaLogo from "@/assets/logos/tanla.svg";

const useMock = isUseMock();

const router = useRouter();
const auth = useAuthStore();
const { openInstallSheet } = useInstallNudge();
const { isInstalled, isIOS } = usePwaInstall();
const { phoneNumber, mobileMasked } = storeToRefs(auth);

const LANGUAGES = [
  "English", "Hindi", "Bengali", "Assamese", "Gujarati", "Kannada",
  "Malayalam", "Marathi", "Odia", "Punjabi", "Tamil", "Telugu",
  "Manipuri", "Urdu",
];

const displayPhone = computed(() => {
  if (!useMock && mobileMasked.value) return mobileMasked.value;
  const p = phoneNumber.value;
  if (!p) return "—";
  return p.length === 10 ? `+91 ${p.slice(0, 5)} ${p.slice(5)}` : `+91 ${p}`;
});

const notificationsOn = ref(true);
const language = ref("English");
const showLangPicker = ref(false);
const langSearch = ref("");

const editing = ref(false);
const name = ref("");
const nameInput = ref("");
const email = ref("");
const emailInput = ref("");
const emailVerified = ref(false);
const showEmailOtp = ref(false);
const emailOtp = ref("");
const verifyingEmail = ref(false);

const filteredLangs = computed(() =>
  LANGUAGES.filter((l) => l.toLowerCase().includes(langSearch.value.toLowerCase()))
);

function handleEdit() {
  nameInput.value = name.value;
  emailInput.value = email.value;
  editing.value = true;
  showEmailOtp.value = false;
  emailOtp.value = "";
}

function handleCancelEdit() {
  editing.value = false;
  showEmailOtp.value = false;
  emailOtp.value = "";
}

function handleSave() {
  const trimmedName = nameInput.value.trim();
  const trimmedEmail = emailInput.value.trim();
  if (trimmedName) name.value = trimmedName;
  if (trimmedEmail && trimmedEmail !== email.value) {
    showEmailOtp.value = true;
    toast.info("OTP sent to " + trimmedEmail);
    return;
  }
  editing.value = false;
  toast.success("Profile updated");
}

function handleVerifyEmail() {
  if (emailOtp.value.length !== 6 || verifyingEmail.value) return;
  verifyingEmail.value = true;
  setTimeout(() => {
    email.value = emailInput.value.trim();
    emailVerified.value = true;
    verifyingEmail.value = false;
    showEmailOtp.value = false;
    editing.value = false;
    if (nameInput.value.trim()) name.value = nameInput.value.trim();
    toast.success("Email verified & profile updated");
  }, 1200);
}

function handleSelectLang(lang: string) {
  language.value = lang;
  showLangPicker.value = false;
  langSearch.value = "";
  toast.success(`Language changed to ${lang}`);
}

function toggleNotifications() {
  notificationsOn.value = !notificationsOn.value;
  toast.success(notificationsOn.value ? "Notifications enabled" : "Notifications disabled");
}

async function logout() {
  await auth.logout();
  router.replace("/login");
}
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <!-- Hero header -->
    <div class="hero-gradient sticky top-0 z-50 rounded-b-3xl px-5 pb-6 pt-8 text-primary-foreground">
      <div class="flex items-center gap-4">
        <div class="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-primary-foreground/20">
          <User class="h-7 w-7 text-primary-foreground" />
        </div>
        <div class="min-w-0 flex-1">
          <template v-if="name && !editing">
            <p class="font-display text-base font-bold text-primary-foreground">{{ name }}</p>
            <div class="mt-1 flex items-center gap-1.5">
              <Phone class="h-3 w-3 text-primary-foreground/60" />
              <span class="text-xs text-primary-foreground/70">{{ displayPhone }}</span>
            </div>
          </template>
          <div v-else class="flex items-center gap-1.5">
            <Phone class="h-3.5 w-3.5 text-primary-foreground/80" />
            <span class="font-display text-base font-bold text-primary-foreground">{{ displayPhone }}</span>
          </div>
          <div v-if="email && emailVerified && !editing" class="mt-0.5 flex items-center gap-1">
            <Mail class="h-3 w-3 text-primary-foreground/60" />
            <span class="text-xs text-primary-foreground/70">{{ email }}</span>
            <ShieldCheck class="h-3 w-3 text-primary-foreground/60" />
          </div>
        </div>
        <button
          v-if="useMock && !editing"
          class="rounded-xl bg-primary-foreground/10 p-2 transition-colors hover:bg-primary-foreground/20"
          aria-label="Edit profile"
          @click="handleEdit"
        >
          <Pencil class="h-4 w-4 text-primary-foreground" />
        </button>
      </div>

      <!-- Edit section -->
      <div v-if="editing" class="mt-4 space-y-3 border-t border-primary-foreground/15 pt-4">
        <div>
          <label class="text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/60">Name</label>
          <input
            v-model="nameInput"
            placeholder="Enter your name"
            class="mt-1 w-full rounded-lg bg-primary-foreground/15 px-3 py-2 text-sm font-medium text-primary-foreground outline-none placeholder:text-primary-foreground/40 focus:ring-2 focus:ring-primary-foreground/30"
          />
        </div>
        <div>
          <label class="text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/60">Email</label>
          <input
            v-model="emailInput"
            type="email"
            placeholder="Enter your email"
            :disabled="showEmailOtp"
            class="mt-1 w-full rounded-lg bg-primary-foreground/15 px-3 py-2 text-sm font-medium text-primary-foreground outline-none placeholder:text-primary-foreground/40 focus:ring-2 focus:ring-primary-foreground/30 disabled:opacity-60"
          />
        </div>

        <div v-if="showEmailOtp">
          <label class="text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/60">Verify Email OTP</label>
          <div class="mt-2">
            <OtpInput v-model="emailOtp" variant="onHero" @complete="handleVerifyEmail" />
          </div>
          <button
            :disabled="emailOtp.length !== 6 || verifyingEmail"
            class="mt-3 w-full rounded-lg bg-primary-foreground/20 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-40"
            @click="handleVerifyEmail"
          >
            {{ verifyingEmail ? "Verifying…" : "Verify Email" }}
          </button>
          <button
            class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary-foreground/10 py-2 text-xs font-semibold text-primary-foreground/70"
            @click="handleCancelEdit"
          >
            <X class="h-3.5 w-3.5" /> Cancel
          </button>
        </div>

        <div v-else class="flex gap-2 pt-1">
          <button
            class="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-foreground/20 py-2 text-xs font-semibold text-primary-foreground"
            @click="handleSave"
          >
            <Check class="h-3.5 w-3.5" /> Save
          </button>
          <button
            class="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-foreground/10 py-2 text-xs font-semibold text-primary-foreground/70"
            @click="handleCancelEdit"
          >
            <X class="h-3.5 w-3.5" /> Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Preferences -->
    <div v-if="useMock" class="mt-6 px-5">
      <h2 class="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preferences</h2>
      <div class="overflow-hidden rounded-2xl border border-border/40 bg-card shadow-card">
        <button
          class="flex w-full items-center gap-3.5 border-b border-border/40 px-4 py-3.5 text-left transition-colors active:bg-secondary/50"
          @click="langSearch = ''; showLangPicker = true"
        >
          <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
            <Globe class="h-[18px] w-[18px] text-foreground" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">Language</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">Communication language preference</p>
          </div>
          <div class="flex flex-shrink-0 items-center gap-1">
            <span class="text-xs text-muted-foreground">{{ language }}</span>
            <ChevronRight class="h-4 w-4 text-muted-foreground/50" />
          </div>
        </button>

        <button
          class="flex w-full items-center gap-3.5 border-b border-border/40 px-4 py-3.5 text-left transition-colors active:bg-secondary/50"
          @click="toggleNotifications"
        >
          <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
            <Bell class="h-[18px] w-[18px] text-foreground" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">Notifications</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">Consent change &amp; expiry alerts</p>
          </div>
          <div
            :class="[
              'relative h-6 w-11 flex-shrink-0 rounded-full transition-colors',
              notificationsOn ? 'bg-primary' : 'bg-muted',
            ]"
          >
            <span
              :class="[
                'absolute top-0.5 h-5 w-5 rounded-full bg-card shadow-sm transition-all',
                notificationsOn ? 'left-[20px]' : 'left-0.5',
              ]"
            />
          </div>
        </button>

        <button
          class="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors active:bg-secondary/50"
          @click="router.push('/activity')"
        >
          <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
            <History class="h-[18px] w-[18px] text-foreground" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">Activity History</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">Full consent audit trail</p>
          </div>
          <ChevronRight class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
        </button>
      </div>
    </div>

    <div v-else class="mt-6 px-5">
      <h2 class="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preferences</h2>
      <div class="overflow-hidden rounded-2xl border border-border/40 bg-card shadow-card">
        <button
          class="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors active:bg-secondary/50"
          @click="router.push('/activity')"
        >
          <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
            <History class="h-[18px] w-[18px] text-foreground" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">Activity History</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">Full consent audit trail</p>
          </div>
          <ChevronRight class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
        </button>
      </div>
      <p class="mt-3 px-1 text-[11px] text-muted-foreground">
        Name, email, language, and notification preferences are not saved yet in this build.
      </p>
    </div>

    <!-- Support -->
    <div class="mt-6 px-5">
      <h2 class="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Support</h2>
      <div class="overflow-hidden rounded-2xl border border-border/40 bg-card shadow-card">
        <button
          class="flex w-full items-center gap-3.5 border-b border-border/40 px-4 py-3.5 text-left transition-colors active:bg-secondary/50"
          @click="router.push('/complaint')"
        >
          <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-destructive/10">
            <AlertTriangle class="h-[18px] w-[18px] text-destructive" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-destructive">Raise a Complaint</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">Report unauthorised spam</p>
          </div>
          <ChevronRight class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
        </button>
        <button
          class="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors active:bg-secondary/50"
          @click="toast.info('Help & FAQ section coming soon')"
        >
          <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted">
            <HelpCircle class="h-[18px] w-[18px] text-foreground" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">Help &amp; FAQ</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">How consent wallet works</p>
          </div>
          <ChevronRight class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
        </button>
      </div>
    </div>

    <!-- Install app -->
    <div class="mt-6 px-5">
      <h2 class="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Install App</h2>
      <div class="overflow-hidden rounded-2xl border border-border/40 bg-card shadow-card">
        <div v-if="isInstalled" class="flex items-center gap-3.5 px-4 py-3.5">
          <div class="rounded-xl bg-accent/10 p-2"><Check class="h-4 w-4 text-accent" /></div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">App Installed</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">Already on your home screen</p>
          </div>
        </div>
        <button
          v-else
          class="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-secondary/50 active:bg-secondary"
          @click="openInstallSheet"
        >
          <div class="rounded-xl bg-accent/10 p-2"><Smartphone class="h-4 w-4 text-accent" /></div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-card-foreground">Add to Home Screen</p>
            <p class="mt-0.5 text-[11px] text-muted-foreground">
              {{ isIOS ? "Tap Share → Add to Home Screen" : "Install for quick access" }}
            </p>
          </div>
          <Share class="h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
        </button>
      </div>
    </div>

    <!-- Logout -->
    <div class="mt-8 flex flex-col items-center gap-3 px-5">
      <button
        class="flex items-center gap-2 text-sm font-semibold text-destructive transition-opacity hover:opacity-80"
        @click="logout"
      >
        <LogOut class="h-4 w-4" /> Logout
      </button>
      <p class="text-[11px] text-muted-foreground">Consent Wallet v1.0.0</p>
      <div class="mt-1 flex items-center gap-1.5">
        <span class="text-[10px] text-muted-foreground/60">Powered by</span>
        <img :src="tanlaLogo" alt="Tanla" class="h-3.5" />
      </div>
    </div>

    <!-- Language picker bottom sheet -->
    <BottomSheet
      :open="showLangPicker"
      title="Select Language"
      @close="showLangPicker = false"
    >
      <div class="flex-shrink-0 px-5 pb-3">
        <div class="flex items-center gap-2 rounded-xl border border-border/40 bg-secondary px-3 py-2.5">
          <Search class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <input
            v-model="langSearch"
            placeholder="Search languages..."
            class="flex-1 bg-transparent text-sm text-card-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>
      <div class="flex-1 space-y-1 overflow-y-auto px-5 pb-8">
        <button
          v-for="lang in filteredLangs"
          :key="lang"
          :class="[
            'flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors',
            lang === language ? 'bg-accent/10 text-accent' : 'text-card-foreground hover:bg-secondary',
          ]"
          @click="handleSelectLang(lang)"
        >
          {{ lang }}
          <Check v-if="lang === language" class="h-4 w-4 text-accent" />
        </button>
        <p v-if="filteredLangs.length === 0" class="py-6 text-center text-sm text-muted-foreground">
          No languages found
        </p>
      </div>
    </BottomSheet>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
