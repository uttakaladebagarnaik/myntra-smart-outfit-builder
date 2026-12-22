import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  const icon =
    toast.type === 'info' ? (
      <Info className="h-4 w-4 shrink-0 text-sky-400" />
    ) : toast.type === 'warning' ? (
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
    ) : (
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed bottom-6 left-1/2 z-50 flex max-w-[92vw] items-center gap-2.5 rounded-full bg-[#282C3F] px-4 py-2.5 text-sm font-medium text-white shadow-xl ring-1 ring-white/10"
    >
      {icon}
      <span className="truncate">{toast.text}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 rounded-full p-0.5 text-white/60 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
