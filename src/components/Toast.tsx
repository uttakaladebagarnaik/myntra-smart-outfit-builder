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
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.95 }}
          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          className="fixed bottom-6 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/10 bg-[#0B0B0D] px-5 py-3 text-xs font-semibold text-white shadow-2xl"
        >
          {toast.type === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-sky-400" />
          ) : toast.type === 'warning' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <Check className="h-4 w-4 shrink-0 text-[#059669]" />
          )}
          <span className="truncate">{toast.text}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                dismissToast();
              }}
              className="ml-1 shrink-0 rounded-full bg-[#FF3F6C] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#E62E59]"
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-0.5 rounded-full p-0.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
