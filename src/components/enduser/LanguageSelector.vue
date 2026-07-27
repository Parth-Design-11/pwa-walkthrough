<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from "vue";
import { Globe, Check, Search } from "lucide-vue-next";
import { useLanguage, type Language } from "@/composables/useLanguage";

withDefaults(defineProps<{ variant?: "default" | "onHero" }>(), {
  variant: "default",
});

const { language, languages, setLanguage } = useLanguage();

const open = ref(false);
const query = ref("");
const root = ref<HTMLElement | null>(null);

const filtered = computed(() =>
  languages.filter((l) => l.toLowerCase().includes(query.value.trim().toLowerCase()))
);

function toggle() {
  open.value = !open.value;
  if (open.value) query.value = "";
}

function choose(lang: Language) {
  setLanguage(lang);
  open.value = false;
}

function onDocClick(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false;
}

if (typeof document !== "undefined") {
  document.addEventListener("click", onDocClick);
  onBeforeUnmount(() => document.removeEventListener("click", onDocClick));
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      :class="[
        'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
        variant === 'onHero'
          ? 'text-primary-foreground/90 hover:bg-primary-foreground/15'
          : 'text-foreground hover:bg-muted',
      ]"
      :aria-expanded="open"
      aria-haspopup="listbox"
      aria-label="Select language"
      @click="toggle"
    >
      <Globe class="h-4 w-4" />
      <span class="hidden sm:inline">{{ language }}</span>
    </button>

    <div
      v-if="open"
      class="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-elevated"
      role="listbox"
    >
      <div class="border-b border-border p-2">
        <div class="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
          <Search class="h-4 w-4 text-muted-foreground" />
          <input
            v-model="query"
            placeholder="Search language"
            class="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
      </div>
      <div class="max-h-64 overflow-y-auto py-1">
        <button
          v-for="lang in filtered"
          :key="lang"
          type="button"
          class="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
          role="option"
          :aria-selected="lang === language"
          @click="choose(lang)"
        >
          <span>{{ lang }}</span>
          <Check v-if="lang === language" class="h-4 w-4 text-primary" />
        </button>
        <p v-if="filtered.length === 0" class="px-4 py-3 text-sm text-muted-foreground">
          No match
        </p>
      </div>
    </div>
  </div>
</template>
