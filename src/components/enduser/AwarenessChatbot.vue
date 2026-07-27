<script setup lang="ts">
import { ref, nextTick } from "vue";
import { MessageCircle, X, Send, Bot, ArrowLeft } from "lucide-vue-next";
import { chatbotQuestions, CHATBOT_DISCLAIMER, type ChatbotQA } from "@/data/awarenessContent";

interface Message {
  from: "bot" | "user";
  text: string;
}

const open = ref(false);
const messages = ref<Message[]>([]);
const scroller = ref<HTMLElement | null>(null);

function greet() {
  if (messages.value.length === 0) {
    messages.value.push({ from: "bot", text: CHATBOT_DISCLAIMER });
    messages.value.push({
      from: "bot",
      text: "Ask me anything about how consent works, or pick a question below.",
    });
  }
}

function openChat() {
  open.value = true;
  greet();
}

async function scrollToEnd() {
  await nextTick();
  if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight;
}

async function ask(qa: ChatbotQA) {
  messages.value.push({ from: "user", text: qa.question });
  await scrollToEnd();
  window.setTimeout(async () => {
    messages.value.push({ from: "bot", text: qa.answer });
    await scrollToEnd();
  }, 350);
}
</script>

<template>
  <div>
    <!-- Launcher -->
    <button
      v-if="!open"
      type="button"
      class="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-elevated transition-transform hover:bg-primary/90 active:scale-95"
      aria-label="Open the consent awareness assistant"
      @click="openChat"
    >
      <MessageCircle class="h-5 w-5" />
      <span class="hidden sm:inline">Ask about consent</span>
    </button>

    <!-- Panel -->
    <Transition name="chat">
      <div
        v-if="open"
        class="fixed bottom-5 right-5 z-40 flex h-[min(560px,80vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-elevated"
        role="dialog"
        aria-label="Consent awareness assistant"
      >
        <!-- Header -->
        <div class="card-header-gradient flex items-center justify-between px-4 py-3.5">
          <div class="flex items-center gap-2.5">
            <div class="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/20">
              <Bot class="card-header-text h-5 w-5" />
            </div>
            <div class="leading-tight">
              <p class="card-header-text font-display text-sm font-bold">Consent Assistant</p>
              <p class="card-header-text-muted text-[11px]">Public mode · learning only</p>
            </div>
          </div>
          <button
            type="button"
            class="card-header-text rounded-lg p-1.5 transition-colors hover:bg-primary-foreground/15"
            aria-label="Close assistant"
            @click="open = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <!-- Messages -->
        <div ref="scroller" class="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4">
          <div
            v-for="(m, i) in messages"
            :key="i"
            :class="['flex', m.from === 'user' ? 'justify-end' : 'justify-start']"
          >
            <div
              :class="[
                'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                m.from === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-card text-card-foreground shadow-sm',
              ]"
            >
              {{ m.text }}
            </div>
          </div>
        </div>

        <!-- Suggested questions -->
        <div class="border-t border-border bg-card px-3 py-3">
          <p class="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Suggested questions
          </p>
          <div class="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
            <button
              v-for="qa in chatbotQuestions"
              :key="qa.question"
              type="button"
              class="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              @click="ask(qa)"
            >
              {{ qa.question }}
            </button>
          </div>
          <NuxtLink
            to="/login"
            class="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted/70"
          >
            <ArrowLeft class="h-3.5 w-3.5 rotate-180" />
            Sign in to see your own consents
          </NuxtLink>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.chat-enter-active,
.chat-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.chat-enter-from,
.chat-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
}
</style>
