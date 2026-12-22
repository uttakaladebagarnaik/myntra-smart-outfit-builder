import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, AlertCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_EASE } from '../utils/motion';

export function Toast() {
  const { toast, dismissToast } = useStore();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          className="fixed bottom-6 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 bg-[#141414] px-4 py-2.5 text-xs font-medium tracking-[0.02em] text-[#FAF9F7] shadow-lg"
        >
          {toast.type === 'info' ? (
            <Info className="h-3.5 w-3.5 shrink-0 text-neutral-300" />
          ) : toast.type === 'warning' ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          ) : (
            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          )}
          <span className="truncate">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-1 p-0.5 text-neutral-400 transition-colors hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
