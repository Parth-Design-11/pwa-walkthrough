<script setup lang="ts">
definePageMeta({ public: true });

import { useRouter } from "vue-router";
import { Compass } from "lucide-vue-next";
import { Button } from "@/components/ui/button";

const router = useRouter();
</script>

<template>
  <div class="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 bg-background px-6 text-center">
    <div class="rounded-full bg-muted p-4">
      <Compass class="h-8 w-8 text-muted-foreground" />
    </div>
    <p class="font-display text-4xl font-extrabold text-foreground">404</p>
    <p class="text-base text-muted-foreground">Oops! We couldn't find that page.</p>
    <Button class="mt-2" @click="router.push('/')">Return Home</Button>
  </div>
</template>
