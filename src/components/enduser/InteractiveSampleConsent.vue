<script setup lang="ts">
import { ref } from "vue";
import {
  MessageSquare,
  MessageCircle,
  Phone,
  Radio,
  Clock,
  Repeat,
  CalendarClock,
  BadgeCheck,
} from "lucide-vue-next";

/** Local-only demo state — nothing here is persisted or sent anywhere. */
interface ChannelToggle {
  key: string;
  label: string;
  icon: unknown;
  allowed: boolean;
}

const channels = ref<ChannelToggle[]>([
  { key: "sms", label: "SMS", icon: MessageSquare, allowed: true },
  { key: "whatsapp", label: "WhatsApp", icon: MessageCircle, allowed: true },
  { key: "voice", label: "Voice calls", icon: Phone, allowed: false },
  { key: "rcs", label: "RCS", icon: Radio, allowed: false },
]);

function toggle(ch: ChannelToggle) {
  ch.allowed = !ch.allowed;
}
</script>

<template>
  <div class="overflow-hidden rounded-3xl border border-border bg-card shadow-elevated">
    <!-- Header -->
    <div class="card-header-gradient px-5 py-4">
      <div class="flex items-center justify-between">
        <div>
          <p class="card-header-text-muted text-[11px] font-semibold uppercase tracking-wider">
            Sample consent
          </p>
          <p class="card-header-text font-display text-lg font-bold leading-tight">ABC Loans</p>
        </div>
        <span
          class="inline-flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground"
        >
          <BadgeCheck class="h-3.5 w-3.5" />
          Verified
        </span>
      </div>
    </div>

    <div class="space-y-5 p-5">
      <!-- Identity -->
      <dl class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt class="text-xs text-muted-foreground">Enterprise</dt>
          <dd class="font-medium text-foreground">ABC Financial Services</dd>
        </div>
        <div>
          <dt class="text-xs text-muted-foreground">Line of business</dt>
          <dd class="font-medium text-foreground">Personal Loans</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-xs text-muted-foreground">Purpose</dt>
          <dd class="font-medium text-foreground">Promotional personal-loan offers</dd>
        </div>
      </dl>

      <!-- Channels -->
      <div>
        <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Channels — tap to try
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="ch in channels"
            :key="ch.key"
            type="button"
            :aria-pressed="ch.allowed"
            :class="[
              'flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors',
              ch.allowed
                ? 'border-success/40 bg-success/10'
                : 'border-border bg-background',
            ]"
            @click="toggle(ch)"
          >
            <span class="flex items-center gap-2 text-sm font-medium text-foreground">
              <component :is="ch.icon" class="h-4 w-4 text-muted-foreground" />
              {{ ch.label }}
            </span>
            <span
              :class="[
                'text-[11px] font-semibold',
                ch.allowed ? 'text-success' : 'text-muted-foreground',
              ]"
            >
              {{ ch.allowed ? "Allowed" : "Off" }}
            </span>
          </button>
        </div>
      </div>

      <!-- Terms -->
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="rounded-xl bg-muted/60 px-2 py-3">
          <Clock class="mx-auto h-4 w-4 text-muted-foreground" />
          <p class="mt-1.5 text-[11px] font-medium text-foreground">10 AM–6 PM</p>
          <p class="text-[10px] text-muted-foreground">Preferred time</p>
        </div>
        <div class="rounded-xl bg-muted/60 px-2 py-3">
          <Repeat class="mx-auto h-4 w-4 text-muted-foreground" />
          <p class="mt-1.5 text-[11px] font-medium text-foreground">Twice / month</p>
          <p class="text-[10px] text-muted-foreground">Frequency</p>
        </div>
        <div class="rounded-xl bg-muted/60 px-2 py-3">
          <CalendarClock class="mx-auto h-4 w-4 text-muted-foreground" />
          <p class="mt-1.5 text-[11px] font-medium text-foreground">30 Sep 2026</p>
          <p class="text-[10px] text-muted-foreground">Expiry</p>
        </div>
      </div>

      <p class="rounded-xl bg-primary/5 px-4 py-3 text-center text-sm font-medium text-foreground">
        This is the level of control available in your Consent Wallet.
      </p>
    </div>
  </div>
</template>
