<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import {
  LifeBuoy,
  BookOpen,
  ShieldCheck,
  Flag,
  MessageCircle,
  ArrowRight,
} from "lucide-vue-next";
import { fadeUp, stagger } from "@/lib/motionPresets";

const helpTopics = [
  {
    icon: BookOpen,
    title: "Understand consent",
    description: "Learn what consent means, how channels work and what your actions do.",
    to: "/end-user/understand-consent",
  },
  {
    icon: ShieldCheck,
    title: "Verify a sender",
    description: "Check whether an enterprise, header or sender ID is genuine.",
    to: "/end-user/verify",
  },
  {
    icon: Flag,
    title: "Report a problem",
    description: "Flag a consent or message you do not recognise for review.",
    to: "/login",
  },
  {
    icon: LifeBuoy,
    title: "Account & sign in",
    description: "Sign in with your mobile number and one-time password.",
    to: "/login",
  },
];

const faqs = [
  {
    q: "Why am I seeing consents I do not remember giving?",
    a: "An enterprise may have claimed an older consent. Sign in, open the consent, review the evidence, and confirm, modify or report it.",
  },
  {
    q: "Does reporting stop the messages immediately?",
    a: "Not always. Reporting flags something for review. If you also want communication to stop, choose 'Report and revoke'.",
  },
  {
    q: "Is my data safe on a shared device?",
    a: "Yes — you can mark a device as shared during sign in. We use a shorter session, avoid saving sensitive details and show a clear sign-out.",
  },
  {
    q: "Can an assistant change my consents for me?",
    a: "Only with your explicit confirmation. Assistants can prepare actions, but sensitive changes always ask you to confirm.",
  },
];
</script>

<template>
  <div>
    <!-- Header -->
    <section class="border-b border-border bg-card">
      <div class="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h1
          v-motion
          :initial="fadeUp.initial"
          :enter="fadeUp.enter"
          class="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Help centre
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Find answers about consent, verification and managing your communication preferences.
        </p>
      </div>
    </section>

    <!-- Topics -->
    <section class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-4 sm:grid-cols-2">
        <NuxtLink
          v-for="(topic, i) in helpTopics"
          :key="topic.title"
          v-motion
          :initial="stagger(i, 50).initial"
          :enter="stagger(i, 50).enter"
          :to="topic.to"
          class="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated"
        >
          <div class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <component :is="topic.icon" class="h-5 w-5 text-primary" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="font-display text-sm font-bold text-foreground">{{ topic.title }}</p>
            <p class="mt-1 text-sm leading-relaxed text-muted-foreground">{{ topic.description }}</p>
          </div>
          <ArrowRight class="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
        </NuxtLink>
      </div>

      <!-- FAQ -->
      <h2 class="mt-12 font-display text-xl font-bold text-foreground">Frequently asked</h2>
      <div class="mt-5 space-y-4">
        <div
          v-for="faq in faqs"
          :key="faq.q"
          class="rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <p class="font-display text-sm font-semibold text-foreground">{{ faq.q }}</p>
          <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">{{ faq.a }}</p>
        </div>
      </div>

      <!-- Assistant nudge -->
      <div class="mt-10 flex items-center gap-4 rounded-2xl border border-border bg-primary/5 px-6 py-5">
        <MessageCircle class="h-6 w-6 flex-shrink-0 text-primary" />
        <div class="flex-1">
          <p class="font-display text-sm font-bold text-foreground">Still have a question?</p>
          <p class="mt-0.5 text-sm text-muted-foreground">
            Ask the consent assistant in the corner of your screen — it can explain how
            anything works.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
