<script setup lang="ts">
definePageMeta({ public: true, layout: "public" });

import { ref } from "vue";
import {
  BookOpen,
  Building2,
  MessageSquare,
  SlidersHorizontal,
  AlertTriangle,
  ChevronDown,
  ArrowRight,
} from "lucide-vue-next";
import { fadeUp } from "@/lib/motionPresets";
import { educationCategories } from "@/data/awarenessContent";

const categoryIcons: Record<string, unknown> = {
  BookOpen,
  Building2,
  MessageSquare,
  SlidersHorizontal,
  AlertTriangle,
};

/** Track which topic is expanded, keyed by "categoryId:index". */
const expanded = ref<string | null>(null);

function toggle(key: string) {
  expanded.value = expanded.value === key ? null : key;
}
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
          Understand consent
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Learn how communication consent works — in simple, everyday language. No jargon,
          no legal database.
        </p>

        <!-- Category quick nav -->
        <nav class="mt-8 flex flex-wrap justify-center gap-2">
          <a
            v-for="cat in educationCategories"
            :key="cat.id"
            :href="`#${cat.id}`"
            class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <component :is="categoryIcons[cat.icon]" class="h-4 w-4" />
            {{ cat.title }}
          </a>
        </nav>
      </div>
    </section>

    <!-- Categories -->
    <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <section
        v-for="cat in educationCategories"
        :id="cat.id"
        :key="cat.id"
        class="scroll-mt-24 py-8 first:pt-0"
      >
        <div class="flex items-start gap-3">
          <div class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <component :is="categoryIcons[cat.icon]" class="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 class="font-display text-xl font-bold text-foreground">{{ cat.title }}</h2>
            <p class="mt-1 text-sm text-muted-foreground">{{ cat.description }}</p>
          </div>
        </div>

        <div class="mt-5 space-y-2.5">
          <div
            v-for="(topic, i) in cat.topics"
            :key="topic.question"
            class="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
              :aria-expanded="expanded === `${cat.id}:${i}`"
              @click="toggle(`${cat.id}:${i}`)"
            >
              <span class="font-display text-sm font-semibold text-foreground">
                {{ topic.question }}
              </span>
              <ChevronDown
                :class="[
                  'h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform',
                  expanded === `${cat.id}:${i}` ? 'rotate-180' : '',
                ]"
              />
            </button>
            <div
              v-if="expanded === `${cat.id}:${i}`"
              class="border-t border-border px-4 py-3.5"
            >
              <p class="text-sm leading-relaxed text-foreground">{{ topic.short }}</p>
              <p v-if="topic.detail" class="mt-2 text-sm leading-relaxed text-muted-foreground">
                {{ topic.detail }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <div class="mt-6 rounded-2xl border border-border bg-primary/5 px-6 py-6 text-center">
        <p class="font-display text-lg font-bold text-foreground">
          Ready to see your own consents?
        </p>
        <p class="mt-1.5 text-sm text-muted-foreground">
          Sign in with your mobile number to view and control who can contact you.
        </p>
        <NuxtLink
          to="/login"
          class="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-card transition-transform hover:bg-primary/90 active:scale-[0.98]"
        >
          Check my consents
          <ArrowRight class="h-4 w-4" />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
