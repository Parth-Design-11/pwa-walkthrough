<script setup lang="ts">
import { ShieldCheck } from "lucide-vue-next";
import ConsentOsLogo from "@/components/ConsentOsLogo.vue";
import tanlaLogo from "@/assets/logos/tanla.svg";

const columns = [
  {
    title: "Understand",
    links: [
      { label: "Understand consent", to: "/end-user/understand-consent" },
      { label: "How it works", to: "/end-user/how-it-works" },
      { label: "Trust & security", to: "/end-user/trust" },
    ],
  },
  {
    title: "Tools",
    links: [
      { label: "Verify a sender", to: "/end-user/verify" },
      { label: "Connected apps", to: "/end-user/integrations" },
      { label: "Check my consents", to: "/login" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", to: "/end-user/help" },
      { label: "Report a problem", to: "/end-user/help" },
      { label: "Sign in", to: "/login" },
    ],
  },
];
</script>

<template>
  <footer class="border-t border-border bg-card">
    <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <div class="flex items-center gap-2.5">
            <div class="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
              <ConsentOsLogo class="h-5 w-5" color="#ffffff" />
            </div>
            <span class="font-display text-[15px] font-bold text-foreground">Consent Wallet</span>
          </div>
          <p class="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            See who claims permission to contact you, control how they may reach you, and
            report anything you do not recognise.
          </p>
        </div>

        <div v-for="col in columns" :key="col.title">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {{ col.title }}
          </h3>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in col.links" :key="link.label">
              <NuxtLink
                :to="link.to"
                class="text-sm text-foreground/80 transition-colors hover:text-primary"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center"
      >
        <p class="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck class="h-3.5 w-3.5" />
          Protected under DPDPA 2023 &amp; TCCCPR
        </p>
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-muted-foreground/70">Powered by</span>
          <img :src="tanlaLogo" alt="Tanla" class="h-4" />
        </div>
      </div>
    </div>
  </footer>
</template>
