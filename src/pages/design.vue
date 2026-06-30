<script setup lang="ts">
definePageMeta({ public: true });

import { storeToRefs } from "pinia";
import {
  ShieldCheck,
  Wallet,
  Bell,
  Sparkles,
  Check,
  X,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { useBrandStore, type Brand } from "@/stores/brand";

// Uses the shared brand store so theme choices stay consistent app-wide (P4).
const brands: Brand[] = ["generic", "jio", "airtel", "vi"];
const brandStore = useBrandStore();
const { brand: activeBrand } = storeToRefs(brandStore);

const colorTokens = [
  { name: "primary", className: "bg-primary text-primary-foreground" },
  { name: "accent", className: "bg-accent text-accent-foreground" },
  { name: "success", className: "bg-success text-success-foreground" },
  { name: "warning", className: "bg-warning text-warning-foreground" },
  {
    name: "destructive",
    className: "bg-destructive text-destructive-foreground",
  },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "muted", className: "bg-muted text-muted-foreground" },
  { name: "card", className: "bg-card text-card-foreground border" },
];

const statusPills = [
  { label: "Opted-in", className: "status-active" },
  { label: "Pending", className: "status-pending" },
  { label: "Expiring", className: "status-expiring" },
  { label: "Opted-out", className: "status-revoked" },
];
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <!-- Hero -->
    <header class="hero-gradient">
      <div class="mx-auto max-w-3xl px-6 py-10 text-white">
        <div class="flex items-center gap-3">
          <ShieldCheck class="h-7 w-7" />
          <h1 class="text-2xl font-bold">Consent Hub — Design System</h1>
        </div>
        <p class="mt-2 text-white/80">
          Living style guide · Vue 3 + Tailwind + shadcn-vue · ported design
          tokens
        </p>
        <NuxtLink
          to="/notifications"
          class="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/25"
        >
          <Bell class="h-4 w-4" /> View Notifications screen (M2) →
        </NuxtLink>
      </div>
    </header>

    <main class="mx-auto max-w-3xl space-y-10 px-6 py-10">
      <!-- Brand switcher -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Brand theme (live)
        </h2>
        <div class="flex flex-wrap gap-2">
          <Button
            v-for="b in brands"
            :key="b"
            :variant="activeBrand === b ? 'default' : 'outline'"
            size="sm"
            class="capitalize"
            @click="brandStore.setBrand(b)"
          >
            {{ b }}
          </Button>
        </div>
        <p class="text-sm text-muted-foreground">
          Switching updates <code>data-brand</code> — primary/accent tokens
          recolor across every component below.
        </p>
      </section>

      <!-- Typography -->
      <section class="space-y-2">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Typography (Inter)
        </h2>
        <Card>
          <CardContent class="space-y-1 pt-6">
            <p class="text-3xl font-extrabold">Display 800 · Heading</p>
            <p class="text-xl font-semibold">Semibold 600 · Subheading</p>
            <p class="text-base">Body 400 · The quick brown fox.</p>
            <p class="text-sm text-muted-foreground">Muted 14px · helper text</p>
          </CardContent>
        </Card>
      </section>

      <!-- Color tokens -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Color tokens
        </h2>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            v-for="t in colorTokens"
            :key="t.name"
            :class="[
              'flex h-20 items-end rounded-xl p-3 text-xs font-medium shadow-card',
              t.className,
            ]"
          >
            {{ t.name }}
          </div>
        </div>
      </section>

      <!-- Buttons -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Buttons
        </h2>
        <div class="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="success"><Check /> Opt-in</Button>
          <Button variant="destructive"><X /> Opt-out</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <!-- Badges + status pills -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Badges & status pills
        </h2>
        <div class="flex flex-wrap items-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="success">Opted-in</Badge>
          <Badge variant="warning">Expiring</Badge>
          <Badge variant="destructive">Opted-out</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span
            v-for="s in statusPills"
            :key="s.label"
            :class="[
              'rounded-full px-3 py-1 text-xs font-semibold',
              s.className,
            ]"
          >
            {{ s.label }}
          </span>
        </div>
      </section>

      <!-- Sample cards -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Cards
        </h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <div class="flex items-center justify-between">
                <CardTitle>HDFC Bank</CardTitle>
                <Badge variant="success">Opted-in</Badge>
              </div>
              <CardDescription>Banking &amp; Financial Services</CardDescription>
            </CardHeader>
            <CardContent class="text-sm text-muted-foreground">
              4 active consents · 1 revoked · 306 days remaining
            </CardContent>
            <CardFooter class="gap-2">
              <Button size="sm" variant="success"><Check /> Opt-in</Button>
              <Button size="sm" variant="outline">Manage</Button>
            </CardFooter>
          </Card>

          <Card class="card-header-gradient overflow-hidden">
            <CardContent class="pt-6">
              <p class="card-header-text text-lg font-semibold">
                Gradient header surface
              </p>
              <p class="card-header-text-muted text-sm">
                Uses <code>--card-header-gradient</code> per brand
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <!-- Nav preview (3 tabs, Assistant removed) -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Bottom nav (Assistant tab removed)
        </h2>
        <div class="frosted-surface mx-auto flex max-w-sm items-center justify-around rounded-2xl py-3">
          <div class="flex flex-col items-center gap-0.5 text-accent">
            <ShieldCheck class="h-5 w-5" />
            <span class="text-[10px] font-medium">Home</span>
          </div>
          <div class="flex flex-col items-center gap-0.5 text-muted-foreground">
            <Wallet class="h-5 w-5" />
            <span class="text-[10px] font-medium">My Wallet</span>
          </div>
          <div class="flex flex-col items-center gap-0.5 text-muted-foreground">
            <Bell class="h-5 w-5" />
            <span class="text-[10px] font-medium">Profile</span>
          </div>
        </div>
        <p class="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Sparkles class="h-4 w-4" /> The Assistant tab is intentionally
          excluded from this build.
        </p>
      </section>
    </main>
  </div>
</template>
