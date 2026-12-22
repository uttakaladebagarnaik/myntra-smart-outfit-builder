import { useEffect, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn, formatINR } from '../../utils/format';

export const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

export const LUXE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.8,
};

export const ELASTIC_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 20,
  mass: 0.85,
};

export const SOFT_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
};

/* ---------------- Word-by-Word Masked Kinetic Typography ---------------- */
interface KineticTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
}

export function KineticText({
  text,
  className,
  wordClassName,
  delay = 0.05,
}: KineticTextProps) {
  const words = text.split(' ');
  return (
    <span className={cn('inline-flex flex-wrap gap-x-[0.26em] gap-y-1', className)}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden pb-[0.06em]">
          <motion.span
            initial={{ y: '112%', clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.2 }}
            animate={{ y: '0%', clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: delay + idx * 0.065,
              ease: LUXE_EASE,
            }}
            className={cn('inline-block will-change-transform', wordClassName)}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ---------------- Rolling Odometer Digit Reel ---------------- */
function OdometerDigit({ digit }: { digit: number }) {
  return (
    <span className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden align-top">
      <motion.span
        animate={{ y: `${-digit * 10}%` }}
        transition={{ type: 'spring', stiffness: 210, damping: 24, mass: 0.65 }}
        className="flex flex-col leading-[1.15em] will-change-transform"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block h-[1.15em] text-center">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

interface OdometerPriceProps {
  value: number;
  prefix?: string;
  className?: string;
}

export function OdometerPrice({ value, prefix = '', className }: OdometerPriceProps) {
  const formatted = formatINR(Math.max(0, Math.round(value)));
  const chars = formatted.split('');

  return (
    <span className={cn('inline-flex items-baseline tabular-nums', className)}>
      {prefix && <span>{prefix}</span>}
      {chars.map((char, idx) => {
        const key = `${chars.length - idx}-${char === ',' || char === '₹' ? char : 'd'}`;
        if (/\d/.test(char)) {
          return <OdometerDigit key={key} digit={Number(char)} />;
        }
        return (
          <span key={key} className="leading-[1.15em]">
            {char}
          </span>
        );
      })}
    </span>
  );
}

/* ---------------- Smooth Animated Counter (for %, Drawer, etc.) ---------------- */
interface AnimatedCounterProps {
  value: number;
  currency?: boolean;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({
  value,
  currency = false,
  suffix = '',
  className,
}: AnimatedCounterProps) {
  const motionVal = useMotionValue(value);
  const spring = useSpring(motionVal, { stiffness: 160, damping: 24, mass: 0.6 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  useMotionValueEvent(spring, 'change', (latest) => {
    setDisplay(Math.round(latest));
  });

  return (
    <span className={cn('tabular-nums', className)}>
      {currency ? formatINR(display) : display}
      {suffix}
    </span>
  );
}

/* ---------------- 3D Perspective TiltCard with Radial Spotlight ---------------- */
interface TiltCardProps {
  children: ReactNode | ((parallax: { imgX: ReturnType<typeof useSpring>; imgY: ReturnType<typeof useSpring> }) => ReactNode);
  className?: string;
  maxTilt?: number;
  spotlightColor?: string;
}

export function TiltCard({
  children,
  className,
  maxTilt = 6.5,
  spotlightColor = 'rgba(255, 63, 108, 0.14)',
}: TiltCardProps) {
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const [hovered, setHovered] = useState(false);

  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 290,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 290,
    damping: 24,
  });

  // Inner image depth counter-parallax
  const imgX = useSpring(useTransform(normX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 220,
    damping: 26,
  });
  const imgY = useSpring(useTransform(normY, [-0.5, 0.5], [-7, 7]), {
    stiffness: 220,
    damping: 26,
  });

  const spotlightBg = useMotionTemplate`radial-gradient(300px circle at ${spotX}% ${spotY}%, ${spotlightColor}, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    normX.set(px - 0.5);
    normY.set(py - 0.5);
    spotX.set(px * 100);
    spotY.set(py * 100);
  };

  const handleMouseEnter = () => setHovered(true);
  const handleMouseLeave = () => {
    setHovered(false);
    normX.set(0);
    normY.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -5 }}
        transition={SOFT_SPRING}
        className={cn('relative h-full rounded-2xl will-change-transform', className)}
      >
        {typeof children === 'function' ? children({ imgX, imgY }) : children}

        {/* Dynamic radial spotlight overlay following cursor */}
        <motion.div
          style={{ background: spotlightBg }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl"
          aria-hidden="true"
        />
      </motion.div>
    </div>
  );
}

/* ---------------- Micro-Confetti Burst (Lightweight Inline) ---------------- */
const CONFETTI_COLORS = ['#FF3F6C', '#FF905A', '#FBBF24', '#10B981', '#818CF8', '#FB7185'];

const PARTICLE_VECTORS = Array.from({ length: 14 }, (_, idx) => {
  const angle = (idx / 14) * Math.PI * 2 + (idx % 2 === 0 ? 0.12 : -0.12);
  const distance = 44 + (idx % 3) * 24;
  return {
    id: idx,
    dx: Math.cos(angle) * distance,
    dy: Math.sin(angle) * distance - 16,
    rotate: (idx % 2 === 0 ? 1 : -1) * (120 + idx * 14),
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    shape: idx % 3 === 0 ? 'rounded-full' : 'rounded-sm',
  };
});

export function ConfettiBurst({ triggerKey }: { triggerKey: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      <AnimatePresence>
        {triggerKey > 0 && (
          <div key={triggerKey} className="absolute left-1/2 top-1/2">
            <motion.span
              initial={{ scale: 0.4, opacity: 0.7 }}
              animate={{ scale: 2.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="absolute -left-6 -top-6 h-12 w-12 rounded-full border-2 border-[#FF3F6C]"
            />
            {PARTICLE_VECTORS.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.dx,
                  y: p.dy,
                  scale: [0, 1.1, 0.7],
                  opacity: [1, 1, 0],
                  rotate: p.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                style={{ backgroundColor: p.color }}
                className={cn('absolute -left-1 -top-1 h-2 w-2 shadow-sm', p.shape)}
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- SVG Radial Confidence Gauge (pathLength + spring) ---------------- */
interface LuxeRadialGaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
}

export function LuxeRadialGauge({
  value,
  size = 136,
  strokeWidth = 11,
}: LuxeRadialGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const clamped = Math.max(0, Math.min(100, value));
  const pathTarget = clamped / 100;

  const isTopMatch = clamped >= 90;
  const isStrong = clamped >= 83;
  const gradId = isTopMatch
    ? 'gauge-grad-emerald'
    : isStrong
      ? 'gauge-grad-pink'
      : 'gauge-grad-amber';
  const accentText = isTopMatch
    ? 'text-emerald-600'
    : isStrong
      ? 'text-[#FF3F6C]'
      : 'text-amber-600';

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Pulsing glow aura */}
      <motion.div
        animate={{ scale: [0.92, 1.06, 0.92], opacity: [0.22, 0.45, 0.22] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'absolute inset-2 rounded-full blur-xl will-change-transform',
          isTopMatch ? 'bg-emerald-400' : isStrong ? 'bg-[#FF3F6C]' : 'bg-amber-400'
        )}
      />

      <svg width={size} height={size} className="relative -rotate-90 drop-shadow-sm">
        <defs>
          <linearGradient id="gauge-grad-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>
          <linearGradient id="gauge-grad-pink" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF3F6C" />
            <stop offset="100%" stopColor="#FF905A" />
          </linearGradient>
          <linearGradient id="gauge-grad-amber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="white"
          stroke="#F0F0F2"
          strokeWidth={strokeWidth}
        />

        {/* Animated pathLength ring */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: pathTarget }}
          transition={{ type: 'spring', stiffness: 75, damping: 16, mass: 0.9 }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <AnimatedCounter
          value={clamped}
          suffix="%"
          className={cn('text-3xl font-extrabold tracking-tight', accentText)}
        />
        <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#7E818C]">
          Fit Match
        </span>
      </div>
    </div>
  );
}
