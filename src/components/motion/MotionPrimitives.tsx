import { useEffect, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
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

export const SOFT_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
};

/* ---------------- Animated Counter ---------------- */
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

/* ---------------- 3D Subtle Tilt Card ---------------- */
interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltCard({ children, className, maxTilt = 5 }: TiltCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 280,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 280,
    damping: 24,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -4 }}
        transition={SOFT_SPRING}
        className={cn('h-full will-change-transform', className)}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ---------------- Micro-Confetti Burst ---------------- */
const CONFETTI_COLORS = ['#FF3F6C', '#FF905A', '#FBBF24', '#10B981', '#818CF8', '#FB7185'];

const PARTICLE_VECTORS = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx / 16) * Math.PI * 2 + (idx % 2 === 0 ? 0.1 : -0.1);
  const distance = 48 + (idx % 3) * 26;
  return {
    id: idx,
    dx: Math.cos(angle) * distance,
    dy: Math.sin(angle) * distance - 18,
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
              animate={{ scale: 2.3, opacity: 0 }}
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
                  scale: [0, 1.15, 0.7],
                  opacity: [1, 1, 0],
                  rotate: p.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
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

/* ---------------- Luxe Radial Confidence Gauge ---------------- */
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
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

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
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Soft pulsing halo */}
      <motion.div
        animate={{ scale: [0.94, 1.04, 0.94], opacity: [0.22, 0.42, 0.22] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'absolute inset-2 rounded-full blur-xl',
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

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="white"
          stroke="#F0F0F2"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.75, ease: LUXE_EASE }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <AnimatedCounter
          value={clamped}
          suffix="%"
          className={cn('text-3xl font-extrabold tracking-tight', accentText)}
        />
        <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#7E818C]">
          Confidence
        </span>
      </div>
    </div>
  );
}
