<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowLeft,
  ChevronDown,
  Send,
  X,
  ImageIcon,
  Crop,
  CheckCircle2,
  History,
  Copy,
} from "lucide-vue-next";
import { toast } from "vue-sonner";
import { scalePop } from "@/lib/motionPresets";
import { api } from "@/services";
import { isUseMock } from "@/services/mockConfig";
import AsyncState from "@/components/AsyncState.vue";

const router = useRouter();
const useMock = isUseMock();

const communicationModes = ["SMS", "Voice Call", "Robo Call", "Auto Dial Agent"];

const selectedMode = ref("");
const description = ref("");
const submitting = ref(false);
const showModeDropdown = ref(false);
const uploadedImage = ref<string | null>(null);
const uploadedFileName = ref("");
const submitted = ref(false);
const complaintId = ref("");
const fileInput = ref<HTMLInputElement | null>(null);

const canSubmit = computed(() => !!selectedMode.value && !!uploadedImage.value);

async function handleSubmit() {
  if (!canSubmit.value || submitting.value || !useMock) return;
  submitting.value = true;
  try {
    const complaint = await api.submitComplaint({
      mode: selectedMode.value,
      description: description.value.trim(),
    });
    complaintId.value = complaint.id;
    submitted.value = true;
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Could not submit complaint");
  } finally {
    submitting.value = false;
  }
}

function handleFileUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    toast.error("Please upload an image file");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    toast.error("File size must be under 10MB");
    return;
  }
  uploadedFileName.value = file.name;
  const reader = new FileReader();
  reader.onload = (ev) => (uploadedImage.value = ev.target?.result as string);
  reader.readAsDataURL(file);
}

function removeImage() {
  uploadedImage.value = null;
  uploadedFileName.value = "";
  if (fileInput.value) fileInput.value.value = "";
}

function copyComplaintId() {
  navigator.clipboard?.writeText(complaintId.value);
  toast.success("Complaint ID copied");
}

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/");
}
</script>

<template>
  <div class="mx-auto min-h-screen max-w-lg bg-background pb-24">
    <div class="hero-gradient rounded-b-3xl px-5 pb-6 pt-8 text-primary-foreground">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            class="rounded-xl bg-primary-foreground/15 p-2 transition-colors hover:bg-primary-foreground/25"
            aria-label="Go back"
            @click="goBack"
          >
            <ArrowLeft class="h-4 w-4" />
          </button>
          <div class="flex-1">
            <h1 class="font-display text-xl font-bold">Raise a Complaint</h1>
            <p class="mt-0.5 text-xs text-primary-foreground/70">Report unauthorised spam</p>
          </div>
        </div>
        <button
          v-if="useMock"
          class="rounded-xl bg-primary-foreground/15 p-2.5 transition-colors hover:bg-primary-foreground/25"
          aria-label="Complaint history"
          @click="router.push('/complaint-history')"
        >
          <History class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div v-if="!useMock" class="mt-6 px-5">
      <AsyncState
        :loading="false"
        :error="null"
        :is-empty="true"
        empty-title="Complaints are not available yet"
        empty-message="Spam complaint submission is not supported in this build. Check back when the backend is ready."
      />
    </div>

    <!-- Success state -->
    <div
      v-else-if="submitted"
      v-motion
      :initial="scalePop.initial"
      :enter="scalePop.enter"
      class="mt-10 flex flex-col items-center px-5 text-center"
    >
      <div class="mb-5 rounded-full bg-accent/10 p-5">
        <CheckCircle2 class="h-14 w-14 text-accent" />
      </div>
      <h2 class="font-display text-xl font-bold text-card-foreground">Complaint Submitted!</h2>
      <p class="mt-2 max-w-[280px] text-sm text-muted-foreground">
        Our team will review your complaint and take the necessary action. You will be notified of any updates.
      </p>
      <div class="mt-6 w-full max-w-xs rounded-xl border border-border bg-card p-4 shadow-card">
        <p class="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Complaint ID</p>
        <div class="flex items-center justify-center gap-2">
          <span class="font-mono text-lg font-bold tracking-wider text-card-foreground">{{ complaintId }}</span>
          <button class="rounded-lg p-1.5 transition-colors hover:bg-secondary" @click="copyComplaintId">
            <Copy class="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
        <p class="mt-2 text-[10px] text-muted-foreground">Save this ID for future reference</p>
      </div>
      <div class="mt-8 w-full max-w-xs space-y-3">
        <button
          class="hero-gradient flex h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-bold text-primary-foreground shadow-card"
          @click="router.push('/complaint-history')"
        >
          <History class="h-4 w-4" /> View Complaint History
        </button>
        <button
          class="flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card font-display text-sm font-bold text-card-foreground shadow-card"
          @click="goBack"
        >
          Go Back
        </button>
      </div>
    </div>

    <!-- Form -->
    <div v-else class="mt-6 space-y-5 px-5">
      <div>
        <label class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Mode of Communication
        </label>
        <div class="relative mt-1.5">
          <button
            class="flex h-12 w-full items-center justify-between rounded-xl border border-border bg-card px-4 text-left text-sm shadow-card transition-colors hover:border-foreground/20"
            @click="showModeDropdown = !showModeDropdown"
          >
            <span :class="selectedMode ? 'font-medium text-card-foreground' : 'text-muted-foreground'">
              {{ selectedMode || "Select mode of communication" }}
            </span>
            <ChevronDown :class="['h-4 w-4 text-muted-foreground transition-transform', showModeDropdown && 'rotate-180']" />
          </button>
          <div
            v-if="showModeDropdown"
            class="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-border bg-card shadow-elevated"
          >
            <button
              v-for="mode in communicationModes"
              :key="mode"
              :class="[
                'w-full border-b border-border/30 px-4 py-3 text-left text-sm transition-colors last:border-0 hover:bg-secondary',
                selectedMode === mode ? 'bg-accent/10 font-medium text-accent' : 'text-card-foreground',
              ]"
              @click="selectedMode = mode; showModeDropdown = false"
            >
              {{ mode }}
            </button>
          </div>
        </div>
      </div>

      <div>
        <label class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Upload Screenshot
        </label>
        <div class="mt-1.5 rounded-xl border border-border bg-card p-4 shadow-card">
          <div class="mb-3 flex items-start gap-2 rounded-lg border border-accent/15 bg-accent/5 p-3">
            <Crop class="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p class="text-[11px] leading-relaxed text-muted-foreground">
              Upload a screenshot of the unauthorized message, call log, or notification. Please
              <span class="font-semibold text-accent">highlight or crop</span> the relevant part before uploading.
            </p>
          </div>
          <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleFileUpload" />
          <div v-if="uploadedImage" class="relative">
            <img :src="uploadedImage" alt="Uploaded screenshot" class="max-h-48 w-full rounded-lg border border-border object-contain" />
            <button class="absolute right-2 top-2 rounded-full bg-destructive p-1.5 text-destructive-foreground shadow-card" @click="removeImage">
              <X class="h-3.5 w-3.5" />
            </button>
            <p class="mt-1.5 truncate text-[10px] text-muted-foreground">{{ uploadedFileName }}</p>
          </div>
          <button
            v-else
            class="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border py-8 transition-colors hover:border-accent/40"
            @click="fileInput?.click()"
          >
            <div class="rounded-full bg-secondary p-3"><ImageIcon class="h-5 w-5 text-muted-foreground" /></div>
            <span class="text-xs font-medium text-muted-foreground">Tap to upload screenshot</span>
            <span class="text-[10px] text-muted-foreground/60">PNG, JPG up to 10MB</span>
          </button>
        </div>
      </div>

      <div>
        <div class="flex items-center gap-2">
          <label class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Description</label>
          <span class="text-[10px] italic text-muted-foreground/60">Optional</span>
        </div>
        <textarea
          :value="description"
          rows="4"
          placeholder="Add any additional details..."
          class="mt-1.5 w-full resize-none rounded-xl border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-card outline-none transition-all placeholder:text-muted-foreground focus:border-accent/50 focus:ring-2 focus:ring-accent/30"
          @input="description = ($event.target as HTMLTextAreaElement).value.slice(0, 500)"
        />
        <p class="mt-1 text-right text-[10px] text-muted-foreground">{{ description.length }}/500</p>
      </div>

      <button
        :disabled="!canSubmit || submitting"
        class="hero-gradient flex h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-bold text-primary-foreground shadow-card transition active:scale-[0.98] disabled:opacity-40"
        @click="handleSubmit"
      >
        <template v-if="submitting">Submitting…</template>
        <template v-else><Send class="h-4 w-4" /> Submit Complaint</template>
      </button>
    </div>
  </div>
</template>
