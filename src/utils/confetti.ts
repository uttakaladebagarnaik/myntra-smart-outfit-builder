import confetti from 'canvas-confetti';

const LUXE_COLORS = ['#FF3F6C', '#FBBF24', '#FFFFFF', '#FF85A1', '#FDE68A'];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function fireLuxeConfetti(variant: 'celebrate' | 'subtle' | 'order' = 'celebrate'): void {
  if (prefersReducedMotion()) return;

  if (variant === 'subtle') {
    confetti({
      particleCount: 38,
      spread: 58,
      startVelocity: 28,
      gravity: 0.9,
      scalar: 0.85,
      ticks: 130,
      origin: { y: 0.68 },
      colors: LUXE_COLORS,
    });
    return;
  }

  if (variant === 'order') {
    const duration = 1200;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.72 },
        colors: LUXE_COLORS,
        scalar: 0.95,
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.72 },
        colors: LUXE_COLORS,
        scalar: 0.95,
      });
      if (Date.now() < end) {
        window.requestAnimationFrame(frame);
      }
    };
    frame();
    return;
  }

  // Dual balanced burst for saving outfits
  confetti({
    particleCount: 55,
    spread: 68,
    startVelocity: 36,
    origin: { x: 0.5, y: 0.65 },
    colors: LUXE_COLORS,
    ticks: 160,
    scalar: 0.9,
  });
  window.setTimeout(() => {
    confetti({
      particleCount: 28,
      spread: 95,
      startVelocity: 24,
      origin: { x: 0.5, y: 0.6 },
      colors: LUXE_COLORS,
      ticks: 140,
      scalar: 0.75,
    });
  }, 140);
}
