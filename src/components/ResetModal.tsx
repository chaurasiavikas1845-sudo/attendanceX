import { useEffect } from 'react';

interface ResetModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetModal({ open, onClose, onConfirm }: ResetModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="ios-card max-w-sm w-full p-6 space-y-4">
        <h3 id="reset-modal-title" className="text-base font-bold text-[var(--text)]">
          Reset Your Attendance Data?
        </h3>

        <p className="text-xs text-[var(--sub)] leading-relaxed">
          This clears only your personal attendance logs, holidays, and locks on this device. Shared
          campus GPS coordinates and other accounts remain untouched.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="ios-btn ios-btn-soft px-4 py-2 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-4 py-2 text-xs font-semibold"
          >
            Yes, Reset Everything
          </button>
        </div>
      </div>
    </div>
  );
}
