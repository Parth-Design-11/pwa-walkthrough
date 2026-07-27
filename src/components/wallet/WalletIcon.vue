<script setup lang="ts">
import {
  CheckCircle2,
  Clock,
  FileSearch,
  Ban,
  CalendarX,
  Flag,
  MailOpen,
  CircleCheckBig,
  SlidersHorizontal,
  Bot,
  LayoutGrid,
  PhoneCall,
  Inbox,
  Infinity as InfinityIcon,
  MessageCircle,
  ShieldAlert,
  HelpCircle,
  FileText,
} from "lucide-vue-next";

const props = defineProps<{ name: string; class?: string | (string | undefined)[] }>();

const map: Record<string, unknown> = {
  CheckCircle2,
  Clock,
  FileSearch,
  Ban,
  CalendarX,
  Flag,
  MailOpen,
  CircleCheckBig,
  SlidersHorizontal,
  Bot,
  LayoutGrid,
  PhoneCall,
  Inbox,
  Infinity: InfinityIcon,
  MessageCircle,
  ShieldAlert,
  HelpCircle,
  FileText,
};

const resolved = () => map[props.name] ?? FileText;
</script>

<template>
  <component :is="resolved()" :class="$props.class" />
</template>
