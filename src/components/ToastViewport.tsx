import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "error"
            ? AlertCircle
            : toast.variant === "info"
            ? Info
            : CheckCircle2;

        const styles =
          toast.variant === "error"
            ? "border-red-300 bg-red-950 text-red-50"
            : toast.variant === "info"
            ? "border-brass/40 bg-obsidian text-ivory"
            : "border-brass/50 bg-emerald-deep text-ivory";

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-xl ${styles}`}
          >
            <Icon className="h-4 w-4 shrink-0 text-brass" />
            <span className="max-w-xs">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
