import { useEffect, useState } from 'react';
import { useMotionValue, useMotionValueEvent, useSpring } from 'framer-motion';
import { formatINR } from '../utils/format';

interface AnimatedPriceProps {
  value: number;
  prefix?: string;
  className?: string;
}

export function AnimatedPrice({ value, prefix = '', className }: AnimatedPriceProps) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 140, damping: 24, mass: 0.7 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    mv.set(value);
  }, [value, mv]);

  useMotionValueEvent(spring, 'change', (latest) => {
    setDisplay(Math.round(latest));
  });

  return (
    <span className={className}>
      {prefix}
      {formatINR(display)}
    </span>
  );
}
