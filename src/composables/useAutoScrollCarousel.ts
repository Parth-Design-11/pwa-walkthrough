import { onMounted, onBeforeUnmount, type Ref } from "vue";

/**
 * Slow auto-scroll for a horizontal carousel; pauses while the user is touching
 * or hovering the track (P2 from POLISH_BACKLOG).
 */
export function useAutoScrollCarousel(
  trackRef: Ref<HTMLElement | null>,
  options?: { speed?: number; pauseMs?: number }
) {
  const speed = options?.speed ?? 0.4;
  let rafId = 0;
  let paused = false;
  let resumeTimer: ReturnType<typeof setTimeout> | null = null;

  function pause() {
    paused = true;
    if (resumeTimer) clearTimeout(resumeTimer);
  }

  function scheduleResume() {
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      paused = false;
    }, options?.pauseMs ?? 2500);
  }

  function tick() {
    const el = trackRef.value;
    if (el && !paused && el.scrollWidth > el.clientWidth) {
      el.scrollLeft += speed;
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 1) el.scrollLeft = 0;
    }
    rafId = requestAnimationFrame(tick);
  }

  onMounted(() => {
    const el = trackRef.value;
    if (!el) return;
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("mousedown", pause);
    el.addEventListener("mouseenter", pause);
    el.addEventListener("touchend", scheduleResume, { passive: true });
    el.addEventListener("mouseup", scheduleResume);
    el.addEventListener("mouseleave", scheduleResume);
    rafId = requestAnimationFrame(tick);
  });

  onBeforeUnmount(() => {
    cancelAnimationFrame(rafId);
    if (resumeTimer) clearTimeout(resumeTimer);
    const el = trackRef.value;
    if (!el) return;
    el.removeEventListener("touchstart", pause);
    el.removeEventListener("mousedown", pause);
    el.removeEventListener("mouseenter", pause);
    el.removeEventListener("touchend", scheduleResume);
    el.removeEventListener("mouseup", scheduleResume);
    el.removeEventListener("mouseleave", scheduleResume);
  });
}
