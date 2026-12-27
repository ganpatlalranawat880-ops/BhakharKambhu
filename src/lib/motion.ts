export const EASE_APPLE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.7,
} as const;

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 260,
  damping: 30,
  mass: 0.9,
} as const;

/** Safe viewport trigger that never leaves tall elements invisible on compact screens. */
export const REVEAL_VIEWPORT = {
  once: true,
  amount: 'some',
  margin: '-32px 0px',
} as const;

export const sectionReveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: REVEAL_VIEWPORT,
  transition: { duration: 0.55, ease: EASE_APPLE },
} as const;

export const itemReveal = (index: number, baseDelay = 0.045, maxDelay = 0.22) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: REVEAL_VIEWPORT,
  transition: {
    duration: 0.48,
    delay: Math.min(index * baseDelay, maxDelay),
    ease: EASE_APPLE,
  },
});
