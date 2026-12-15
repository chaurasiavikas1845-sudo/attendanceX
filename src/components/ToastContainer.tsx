import type { ToastItem } from '../types/attendance';

interface ToastContainerProps {
  toasts: ToastItem[];
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2 sm:px-0"
    >
      {toasts.map((toast) => {
        const tone =
          toast.type === 'success'
            ? 'bg-[var(--safe-bg)] text-[var(--safe)]'
            : toast.type === 'danger'
              ? 'bg-[var(--danger-bg)] text-[var(--danger)]'
              : 'bg-[var(--surface)] text-[var(--text)]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-2xl border border-[var(--hairline)] shadow-[var(--card-shadow)] backdrop-blur-md text-xs font-medium ${tone}`}
          >
            {toast.message}
          </div>
        );
      })}
    </div>
  );
}
