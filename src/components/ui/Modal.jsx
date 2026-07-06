import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({ isOpen, onClose, title, children, size = 'default' }) {
  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    default: 'max-h-[85dvh]',
    large: 'max-h-[92dvh]',
    full: 'max-h-[100dvh] rounded-none',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm modal-overlay"
        onClick={onClose}
      />

      {/* Content — Bottom Sheet */}
      <div
        className={`relative w-full bg-midnight-light border-t border-border-light
          rounded-t-3xl ${sizeClasses[size]} overflow-hidden modal-content`}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-text-muted/40" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3">
          <h2 className="text-lg font-bold text-text-primary">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface transition-colors text-text-muted hover:text-text-primary"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto px-5 pb-8 safe-bottom" style={{ maxHeight: 'calc(85dvh - 5rem)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
