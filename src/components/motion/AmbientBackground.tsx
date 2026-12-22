import { motion } from 'framer-motion';

export function AmbientBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-white"
      aria-hidden="true"
    >
      {/* Subtle luxury pink-rose orb */}
      <motion.div
        animate={{
          x: [0, 60, -25, 0],
          y: [0, -40, 30, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#FF3F6C]/[0.06] blur-[90px] will-change-transform"
      />

      {/* Warm champagne gold orb */}
      <motion.div
        animate={{
          x: [0, -50, 35, 0],
          y: [0, 45, -20, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-28 top-1/4 h-[520px] w-[520px] rounded-full bg-amber-300/[0.08] blur-[100px] will-change-transform"
      />

      {/* Soft lavender-blush depth orb */}
      <motion.div
        animate={{
          x: [0, 40, -40, 0],
          y: [0, -30, 25, 0],
          scale: [1, 1.06, 0.95, 1],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-32 left-1/3 h-[500px] w-[500px] rounded-full bg-rose-300/[0.07] blur-[110px] will-change-transform"
      />

      {/* Ultra-subtle fine grain grid vignette for editorial crispness */}
      <div className="absolute inset-0 bg-[radial-gradient(#282C3F08_1px,transparent_1px)] [background-size:28px_28px] opacity-40" />
    </div>
  );
}
