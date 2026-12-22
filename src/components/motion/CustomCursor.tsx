import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

type CursorMode = 'default' | 'interactive' | 'badge';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState<string>('');
  const [pressed, setPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth trailing spring physics for outer ring
  const ringX = useSpring(mouseX, { stiffness: 280, damping: 28, mass: 0.5 });
  const ringY = useSpring(mouseY, { stiffness: 280, damping: 28, mass: 0.5 });

  // Snappier inner dot
  const dotX = useSpring(mouseX, { stiffness: 750, damping: 42 });
  const dotY = useSpring(mouseY, { stiffness: 750, damping: 42 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        setLabel('');
        return;
      }

      const labeled = target.closest<HTMLElement>('[data-cursor]');
      if (labeled?.dataset.cursor) {
        setMode('badge');
        setLabel(labeled.dataset.cursor);
        return;
      }

      const interactive = target.closest('button, a, select, input[type="range"], [role="button"]');
      if (interactive) {
        setMode('interactive');
        setLabel('');
        return;
      }

      setMode('default');
      setLabel('');
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const ringSize =
    mode === 'badge' ? 68 : mode === 'interactive' ? 46 : 32;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      {/* Trailing Magnetic Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: pressed ? ringSize * 0.85 : ringSize,
          height: pressed ? ringSize * 0.85 : ringSize,
          opacity: visible ? 1 : 0,
          backgroundColor:
            mode === 'badge'
              ? 'rgba(255, 63, 108, 0.92)'
              : mode === 'interactive'
                ? 'rgba(255, 63, 108, 0.1)'
                : 'rgba(255, 255, 255, 0)',
          borderColor:
            mode === 'badge'
              ? 'rgba(255, 63, 108, 0.95)'
              : mode === 'interactive'
                ? 'rgba(255, 63, 108, 0.65)'
                : 'rgba(40, 44, 63, 0.32)',
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.5 }}
        className="fixed left-0 top-0 flex items-center justify-center rounded-full border-[1.5px] shadow-[0_8px_24px_rgba(255,63,108,0.16)] backdrop-blur-[2px]"
      >
        <AnimatePresence>
          {mode === 'badge' && label && (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.16 }}
              className="text-[10px] font-extrabold tracking-[0.14em] text-white"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Precision Center Dot */}
      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible && mode !== 'badge' ? 1 : 0,
          scale: pressed ? 1.8 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#FF3F6C]"
      />
    </div>
  );
}
