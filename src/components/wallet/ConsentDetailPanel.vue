<script setup lang="ts">
import { ref, computed } from "vue";
import { toast } from "vue-sonner";
import {
  BadgeCheck,
  ShieldAlert,
  Building2,
  MessageSquare,
  MessageCircle,
  Radio,
  Phone,
  Clock,
  Repeat,
  CalendarClock,
  FileText,
  Download,
  Bot,
  Check,
  X,
  Ban,
  Flag,
  Pencil,
  ThumbsDown,
} from "lucide-vue-next";
import ConsentStatusBadge from "@/components/wallet/ConsentStatusBadge.vue";
import ConsentActionDialog from "@/components/wallet/ConsentActionDialog.vue";
import { STATUS_META, type WalletConsent } from "@/data/walletMock";

const props = defineProps<{ consent: WalletConsent }>();

interface DialogConfig {
  key: string;
  title: string;
  description: string;
  confirmLabel: string;
  variant: "default" | "destructive" | "success";
  impact?: string;
  apply?: () => void;
}

const dialog = ref<DialogConfig | null>(null);

const channels = computed(() => [
  { key: "sms", label: "SMS", icon: MessageSquare, on: props.consent.channels.sms },
  { key: "whatsapp", label: "WhatsApp", icon: MessageCircle, on: props.consent.channels.whatsapp },
  { key: "rcs", label: "RCS", icon: Radio, on: props.consent.channels.rcs },
  { key: "voice", label: "Voice", icon: Phone, on: props.consent.channels.voice },
]);

function toggleChannel(key: string) {
  const c = props.consent.channels as unknown as Record<string, boolean>;
  c[key] = !c[key];
  toast.success(`${key.toUpperCase()} ${c[key] ? "allowed" : "turned off"} for ${props.consent.brand}`);
}

/** Action buttons available depend on the consent status. */
const actions = computed(() => {
  const s = props.consent.status;
  const list: { key: string; label: string; icon: unknown; variant: string }[] = [];
  if (s === "pending") {
    list.push(
      { key: "approve", label: "Approve", icon: Check, variant: "success" },
      { key: "reject", label: "Reject", icon: ThumbsDown, variant: "destructive" },
      { key: "modify", label: "Modify", icon: Pencil, variant: "outline" },
      { key: "report", label: "Report", icon: Flag, variant: "outline" }
    );
  } else if (s === "claimed") {
    list.push(
      { key: "confirm", label: "Confirm", icon: Check, variant: "success" },
      { key: "modify", label: "Modify", icon: Pencil, variant: "outline" },
      { key: "revoke", label: "Revoke", icon: Ban, variant: "destructive" },
      { key: "report", label: "Report", icon: Flag, variant: "outline" }
    );
  } else if (s === "active") {
    list.push(
      { key: "channels", label: "Change channels", icon: MessageSquare, variant: "outline" },
      { key: "revoke", label: "Revoke", icon: Ban, variant: "destructive" },
      { key: "report", label: "Report", icon: Flag, variant: "outline" }
    );
  } else if (s === "expired") {
    list.push(
      { key: "renew", label: "Renew", icon: Check, variant: "success" },
      { key: "report", label: "Report", icon: Flag, variant: "outline" }
    );
  } else {
    list.push(
      { key: "reportcomm", label: "Report communication", icon: Flag, variant: "outline" },
      { key: "receipt", label: "Download receipt", icon: Download, variant: "outline" }
    );
  }
  return list;
});

const variantBtn: Record<string, string> = {
  success: "bg-success text-success-foreground hover:bg-success/90",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  outline: "border border-border bg-background text-foreground hover:bg-muted",
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
};

function runAction(key: string) {
  const c = props.consent;
  const map: Record<string, DialogConfig> = {
    approve: {
      key,
      title: `Approve ${c.brand}`,
      description: `You are allowing ${c.enterprise} to send ${c.purpose.toLowerCase()} on the terms shown.`,
      confirmLabel: "Confirm approval",
      variant: "success",
      apply: () => { c.status = "active"; },
    },
    confirm: {
      key,
      title: `Confirm claimed consent`,
      description: `You confirm that ${c.enterprise} may communicate for ${c.lob} on the terms shown.`,
      confirmLabel: "Confirm consent",
      variant: "success",
      apply: () => { c.status = "active"; c.reviewed = true; },
    },
    renew: {
      key,
      title: `Renew ${c.brand}`,
      description: `Reactivate this expired consent on its previous terms.`,
      confirmLabel: "Renew consent",
      variant: "success",
      apply: () => { c.status = "active"; },
    },
    reject: {
      key,
      title: `Reject ${c.brand}`,
      description: `You are declining this pending request. The enterprise will not be able to contact you for this purpose.`,
      confirmLabel: "Confirm rejection",
      variant: "destructive",
      apply: () => { c.status = "revoked"; },
    },
    revoke: {
      key,
      title: `Revoke ${c.brand} — ${c.lob}`,
      description: `You are revoking ${c.purpose.toLowerCase()}. This stops the allowed channels for this consent.`,
      confirmLabel: "Confirm revocation",
      variant: "destructive",
      impact: "Other consents from this enterprise are not affected.",
      apply: () => { c.status = "revoked"; c.channels = { sms: false, whatsapp: false, rcs: false, voice: false }; },
    },
    report: {
      key,
      title: `Report this consent`,
      description: `You said you do not recognise this consent. Reporting alone does not necessarily stop communication.`,
      confirmLabel: "Report and revoke",
      variant: "destructive",
      apply: () => { c.status = "reported"; },
    },
    reportcomm: {
      key,
      title: `Report communication`,
      description: `Flag a message or call from ${c.brand} that did not follow your choices.`,
      confirmLabel: "Submit report",
      variant: "default",
      apply: () => { toast.success("Report submitted · RPT-4490"); },
    },
    modify: {
      key,
      title: `Modify ${c.brand}`,
      description: `Adjust the channels, timing or frequency for this consent.`,
      confirmLabel: "Open editor",
      variant: "default",
      apply: () => { toast.info("Channel and timing editor would open here."); },
    },
    channels: {
      key,
      title: `Change channels`,
      description: `Use the channel toggles above to adjust how ${c.brand} may reach you. Changes save instantly.`,
      confirmLabel: "Got it",
      variant: "default",
    },
    receipt: {
      key,
      title: `Download receipt`,
      description: `A human-readable receipt for this consent will be generated.`,
      confirmLabel: "Download",
      variant: "default",
      apply: () => { toast.success("Receipt downloaded"); },
    },
  };
  dialog.value = map[key] ?? null;
}

function confirmDialog() {
  const d = dialog.value;
  if (!d) return;
  d.apply?.();
  if (d.key !== "channels" && d.key !== "modify") {
    toast.success(`${d.title} — done`);
  }
  dialog.value = null;
}

function askAssistant() {
  toast.info(`Assistant: "${props.consent.brand} may contact you via ${channels.value.filter((c) => c.on).map((c) => c.label).join(", ") || "no channels"}."`);
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Identity -->
    <div class="border-b border-border p-5">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h2 class="font-display text-lg font-bold text-foreground">{{ consent.brand }}</h2>
            <BadgeCheck v-if="consent.verified" class="h-4 w-4 text-success" />
            <ShieldAlert v-else class="h-4 w-4 text-destructive" />
          </div>
          <p class="text-sm text-muted-foreground">{{ consent.enterpriseLegal }}</p>
        </div>
        <ConsentStatusBadge :status="consent.status" />
      </div>
      <p class="mt-2 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
        {{ STATUS_META[consent.status].description }}
      </p>
      <dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt class="text-xs text-muted-foreground">Line of business</dt>
          <dd class="font-medium text-foreground">{{ consent.lob }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted-foreground">Industry</dt>
          <dd class="font-medium text-foreground">{{ consent.industry }}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-xs text-muted-foreground">Purpose</dt>
          <dd class="font-medium text-foreground">{{ consent.purpose }}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-xs text-muted-foreground">Sender identifiers</dt>
          <dd class="flex flex-wrap gap-1.5 pt-1">
            <span v-for="s in consent.senderIds" :key="s" class="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">{{ s }}</span>
          </dd>
        </div>
      </dl>
    </div>

    <div class="flex-1 space-y-6 overflow-y-auto p-5">
      <!-- Permission -->
      <section>
        <h3 class="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Permission</h3>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="ch in channels"
            :key="ch.key"
            type="button"
            :disabled="['revoked', 'expired'].includes(consent.status)"
            :class="[
              'flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50',
              ch.on ? 'border-success/40 bg-success/10' : 'border-border bg-background',
            ]"
            @click="toggleChannel(ch.key)"
          >
            <span class="flex items-center gap-2 text-sm font-medium text-foreground">
              <component :is="ch.icon" class="h-4 w-4 text-muted-foreground" />
              {{ ch.label }}
            </span>
            <span :class="['text-[11px] font-semibold', ch.on ? 'text-success' : 'text-muted-foreground']">
              {{ ch.on ? "Allowed" : "Off" }}
            </span>
          </button>
        </div>
        <div class="mt-3 grid grid-cols-3 gap-2 text-center">
          <div class="rounded-xl bg-muted/60 px-2 py-2.5">
            <Clock class="mx-auto h-4 w-4 text-muted-foreground" />
            <p class="mt-1 text-[11px] font-medium text-foreground">{{ consent.preferredTime }}</p>
          </div>
          <div class="rounded-xl bg-muted/60 px-2 py-2.5">
            <Repeat class="mx-auto h-4 w-4 text-muted-foreground" />
            <p class="mt-1 text-[11px] font-medium text-foreground">{{ consent.frequency }}</p>
          </div>
          <div class="rounded-xl bg-muted/60 px-2 py-2.5">
            <CalendarClock class="mx-auto h-4 w-4 text-muted-foreground" />
            <p class="mt-1 text-[11px] font-medium text-foreground">{{ consent.expiry ?? "No expiry" }}</p>
          </div>
        </div>
      </section>

      <!-- Origin & evidence -->
      <section>
        <h3 class="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Origin &amp; evidence</h3>
        <dl class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt class="text-xs text-muted-foreground">Date acquired</dt>
            <dd class="font-medium text-foreground">{{ consent.acquiredOn }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Source</dt>
            <dd class="font-medium text-foreground">{{ consent.source }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Acquisition channel</dt>
            <dd class="font-medium text-foreground">{{ consent.acquisitionChannel }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Migrated</dt>
            <dd class="font-medium text-foreground">{{ consent.migrated ? "Yes" : "No" }}</dd>
          </div>
        </dl>
        <div class="mt-3 flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5">
          <FileText class="h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <span class="text-sm text-foreground">
            {{ consent.evidenceAvailable ? "Enterprise evidence available" : "No evidence submitted yet" }}
          </span>
          <button
            v-if="consent.evidenceAvailable"
            class="ml-auto text-xs font-semibold text-primary hover:underline"
            @click="toast.info('Evidence viewer would open here.')"
          >
            View
          </button>
        </div>
      </section>

      <!-- Lifecycle -->
      <section>
        <h3 class="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Lifecycle</h3>
        <ol class="space-y-3">
          <li v-for="(ev, i) in consent.lifecycle" :key="i" class="flex gap-3">
            <div class="flex flex-col items-center">
              <span :class="['flex h-5 w-5 items-center justify-center rounded-full', ev.done ? 'bg-primary' : 'border-2 border-dashed border-border bg-background']">
                <Check v-if="ev.done" class="h-3 w-3 text-primary-foreground" />
              </span>
              <span v-if="i < consent.lifecycle.length - 1" class="mt-1 w-px flex-1 bg-border" />
            </div>
            <div class="pb-1">
              <p class="text-sm font-medium text-foreground">{{ ev.label }}</p>
              <p class="text-xs text-muted-foreground">{{ ev.date || "Pending" }} · {{ ev.actor }}</p>
            </div>
          </li>
        </ol>
      </section>
    </div>

    <!-- Action bar -->
    <div class="border-t border-border p-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="a in actions"
          :key="a.key"
          type="button"
          :class="['inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors', variantBtn[a.variant]]"
          @click="runAction(a.key)"
        >
          <component :is="a.icon" class="h-4 w-4" />
          {{ a.label }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          @click="askAssistant"
        >
          <Bot class="h-4 w-4 text-primary" />
          Ask assistant
        </button>
      </div>
    </div>

    <ConsentActionDialog
      :open="!!dialog"
      :title="dialog?.title ?? ''"
      :description="dialog?.description ?? ''"
      :confirm-label="dialog?.confirmLabel ?? ''"
      :variant="dialog?.variant"
      :impact="dialog?.impact"
      @close="dialog = null"
      @confirm="confirmDialog"
    />
  </div>
</template>
