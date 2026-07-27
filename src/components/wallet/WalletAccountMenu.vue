<script setup lang="ts">
import { ref, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import {
  ChevronsUpDown,
  Check,
  BadgeCheck,
  User,
  Shield,
  HelpCircle,
  ArrowLeft,
  LogOut,
  Plus,
} from "lucide-vue-next";
import { useWalletContext } from "@/composables/useWalletContext";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const auth = useAuthStore();
const { numbers, activeNumber, activeNumberId, setActiveNumber } = useWalletContext();

const open = ref(false);
const root = ref<HTMLElement | null>(null);

function onDocClick(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false;
}
if (typeof document !== "undefined") {
  document.addEventListener("click", onDocClick);
  onBeforeUnmount(() => document.removeEventListener("click", onDocClick));
}

function pick(id: string) {
  setActiveNumber(id);
  open.value = false;
}
function go(path: string) {
  open.value = false;
  router.push(path);
}
async function logout() {
  open.value = false;
  await auth.logout();
  router.push("/end-user");
}
</script>

<template>
  <div ref="root" class="relative">
    <!-- Popover -->
    <Transition name="acct">
      <div
        v-if="open"
        class="absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-2xl border border-border bg-popover shadow-elevated"
      >
        <p class="px-3 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Switch number
        </p>
        <button
          v-for="num in numbers"
          :key="num.id"
          type="button"
          class="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-muted"
          @click="pick(num.id)"
        >
          <span class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
            {{ num.label.slice(0, 1) }}
          </span>
          <span class="min-w-0 flex-1">
            <span class="flex items-center gap-1 text-sm font-semibold text-foreground">
              +91 {{ num.masked }}
              <BadgeCheck v-if="num.verified" class="h-3.5 w-3.5 text-success" />
            </span>
            <span class="text-[11px] text-muted-foreground">{{ num.label }} · {{ num.active }} active</span>
          </span>
          <Check v-if="num.id === activeNumberId" class="h-4 w-4 flex-shrink-0 text-primary" />
        </button>
        <button
          type="button"
          class="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          @click="go('/wallet/profile')"
        >
          <span class="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-border">
            <Plus class="h-4 w-4" />
          </span>
          Add a number
        </button>

        <div class="my-1 h-px bg-border" />
        <button type="button" class="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-foreground hover:bg-muted" @click="go('/wallet/profile')">
          <User class="h-4 w-4 text-muted-foreground" /> Profile
        </button>
        <button type="button" class="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-foreground hover:bg-muted" @click="go('/wallet/security')">
          <Shield class="h-4 w-4 text-muted-foreground" /> Security
        </button>
        <button type="button" class="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-foreground hover:bg-muted" @click="go('/end-user/help')">
          <HelpCircle class="h-4 w-4 text-muted-foreground" /> Help
        </button>
        <button type="button" class="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-foreground hover:bg-muted" @click="go('/end-user')">
          <ArrowLeft class="h-4 w-4 text-muted-foreground" /> Back to site
        </button>
        <div class="my-1 h-px bg-border" />
        <button type="button" class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/5" @click="logout">
          <LogOut class="h-4 w-4" /> Sign out
        </button>
      </div>
    </Transition>

    <!-- Trigger -->
    <button
      type="button"
      class="flex w-full items-center gap-2.5 rounded-xl border border-border/70 bg-background p-2.5 text-left transition-colors hover:bg-muted"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
        {{ activeNumber.label.slice(0, 1) }}
      </span>
      <span class="min-w-0 flex-1 leading-tight">
        <span class="flex items-center gap-1 text-sm font-semibold text-foreground">
          +91 {{ activeNumber.masked }}
          <BadgeCheck v-if="activeNumber.verified" class="h-3.5 w-3.5 text-success" />
        </span>
        <span class="text-[11px] text-muted-foreground">{{ activeNumber.label }} · {{ activeNumber.active }} active</span>
      </span>
      <ChevronsUpDown class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
    </button>
  </div>
</template>

<style scoped>
.acct-enter-active,
.acct-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.acct-enter-from,
.acct-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
