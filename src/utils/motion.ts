export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const FADE_TRANSITION = {
  duration: 0.28,
  ease: EDITORIAL_EASE,
};

export const SETTLE_TRANSITION = {
  duration: 0.36,
  ease: EDITORIAL_EASE,
};

export const DRAWER_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 32,
  mass: 0.9,
};
