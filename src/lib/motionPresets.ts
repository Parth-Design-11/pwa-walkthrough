/** Shared @vueuse/motion presets for entrance / stagger animations. */

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  enter: { opacity: 1, y: 0, transition: { duration: 420, ease: "easeOut" } },
};

export const fadeIn = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 350, ease: "easeOut" } },
};

export const scalePop = {
  initial: { opacity: 0, scale: 0.92 },
  enter: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 380, damping: 28 } },
};

export const slideUp = {
  initial: { opacity: 0, y: 24 },
  enter: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 320, damping: 32 } },
};

/** Staggered list/card entrance — pass the item index. */
export function stagger(index: number, baseDelay = 0) {
  return {
    initial: { opacity: 0, y: 14 },
    enter: {
      opacity: 1,
      y: 0,
      transition: {
        delay: baseDelay + index * 70,
        duration: 400,
        ease: "easeOut",
      },
    },
  };
}

/** Spring transition for toggle knobs. */
export const springToggle = {
  type: "spring" as const,
  stiffness: 520,
  damping: 32,
};
