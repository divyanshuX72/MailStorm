/**
 * ConfirmDialog — Accessible, theme-aware in-app confirmation dialog
 * Replaces browser-native confirm() / alert() dialogs
 */

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, RefreshCw, Loader2, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isLoading?: boolean;
  error?: string | null;
  confirmDisabled?: boolean;
  children?: React.ReactNode;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  error = null,
  confirmDisabled = false,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => {
      const firstBtn = dialogRef.current?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)');
      firstBtn?.focus();
    }, 20);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, isLoading, onClose]);

  if (typeof document === 'undefined') return null;

  const icon =
    variant === 'danger' ? (
      <Trash2 className="h-5 w-5 text-[hsl(var(--destructive))]" />
    ) : variant === 'warning' ? (
      <AlertTriangle className="h-5 w-5 text-[hsl(var(--warning))]" />
    ) : (
      <RefreshCw className="h-5 w-5 text-[hsl(var(--primary))]" />
    );

  const iconBg =
    variant === 'danger'
      ? 'bg-[hsl(var(--destructive)/0.12)]'
      : variant === 'warning'
        ? 'bg-[hsl(var(--warning)/0.12)]'
        : 'bg-[hsl(var(--primary)/0.12)]';

  const confirmBtnClass =
    variant === 'danger'
      ? 'bg-[hsl(var(--destructive))] text-white hover:opacity-90'
      : variant === 'warning'
        ? 'bg-[hsl(var(--warning))] text-white hover:opacity-90'
        : 'gradient-primary text-white hover:opacity-90';

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (!isLoading) onClose();
            }}
            className="fixed inset-0 z-[10001] bg-black/65 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.96, x: '-50%', y: '-50%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, scale: 0.96, x: '-50%', y: '-50%' }}
            transition={{ duration: 0.18 }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
            className="fixed left-1/2 top-1/2 z-[10002] flex w-[calc(100%-1.5rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-2xl"
            style={{ maxHeight: '90dvh' }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[hsl(var(--border))] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
                  {icon}
                </div>
                <h2 id="confirm-dialog-title" className="text-base font-semibold text-[hsl(var(--foreground))]">
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <div id="confirm-dialog-description" className="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
                {description}
              </div>

              {children}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[hsl(var(--destructive)/0.4)] bg-[hsl(var(--destructive)/0.1)] p-3 text-xs text-[hsl(var(--destructive))]"
                >
                  {error}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-[hsl(var(--border))] px-5 py-3.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="min-h-[44px] rounded-xl border border-[hsl(var(--border))] px-4 py-2 text-sm font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))] disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading || confirmDisabled}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${confirmBtnClass}`}
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
