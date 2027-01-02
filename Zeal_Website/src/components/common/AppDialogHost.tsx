import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface AppConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'danger' | 'primary';
}

interface ConfirmRequest extends AppConfirmOptions {
  resolve: (accepted: boolean) => void;
}

interface ToastItem {
  id: number;
  message: string;
  tone: 'error' | 'success' | 'info';
}

let activeConfirmListener: ((req: ConfirmRequest) => void) | null = null;
let activeToastListener: ((toast: ToastItem) => void) | null = null;
let nextToastId = 1;

export const appConfirm = (options: AppConfirmOptions | string): Promise<boolean> => {
  const normalized: AppConfirmOptions =
    typeof options === 'string' ? { message: options } : options;

  if (!activeConfirmListener) {
    return Promise.resolve(false);
  }

  return new Promise<boolean>((resolve) => {
    activeConfirmListener?.({ ...normalized, resolve });
  });
};

const emitToast = (message: string, tone: ToastItem['tone']) => {
  if (!activeToastListener || !message) return;
  activeToastListener({
    id: nextToastId++,
    message,
    tone,
  });
};

export const appToast = {
  error: (message: string) => emitToast(message, 'error'),
  success: (message: string) => emitToast(message, 'success'),
  info: (message: string) => emitToast(message, 'info'),
};

export const AppDialogHost: React.FC = () => {
  const [confirmQueue, setConfirmQueue] = useState<ConfirmRequest[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    activeConfirmListener = (req) => {
      setConfirmQueue((prev) => [...prev, req]);
    };
    activeToastListener = (toast) => {
      setToasts((prev) => [...prev.slice(-2), toast]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, 3600);
    };
    return () => {
      activeConfirmListener = null;
      activeToastListener = null;
    };
  }, []);

  const currentConfirm = confirmQueue[0] || null;

  const closeCurrentConfirm = (accepted: boolean) => {
    if (!currentConfirm) return;
    currentConfirm.resolve(accepted);
    setConfirmQueue((prev) => prev.slice(1));
  };

  useEffect(() => {
    if (!currentConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCurrentConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentConfirm]);

  if (typeof document === 'undefined') return null;

  const isDanger = currentConfirm?.tone === 'danger';

  return createPortal(
    <>
      {/* Non-blocking Mobile/Desktop Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          style={{
            position: 'fixed',
            top: 'calc(14px + env(safe-area-inset-top, 0px))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 4500,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            width: 'min(420px, calc(100vw - 24px))',
            pointerEvents: 'none',
          }}
        >
          {toasts.map((toast) => {
            const bg =
              toast.tone === 'error'
                ? '#FEF2F2'
                : toast.tone === 'success'
                  ? '#ECFDF5'
                  : '#F5F3FF';
            const border =
              toast.tone === 'error'
                ? '#FECACA'
                : toast.tone === 'success'
                  ? '#A7F3D0'
                  : '#DDD6FE';
            const color =
              toast.tone === 'error'
                ? '#991B1B'
                : toast.tone === 'success'
                  ? '#065F46'
                  : '#5B21B6';
            const Icon =
              toast.tone === 'error'
                ? AlertTriangle
                : toast.tone === 'success'
                  ? CheckCircle2
                  : Info;

            return (
              <div
                key={toast.id}
                role="status"
                style={{
                  pointerEvents: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '11px 14px',
                  borderRadius: '14px',
                  background: bg,
                  border: `1.5px solid ${border}`,
                  color,
                  boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  <Icon size={17} style={{ flexShrink: 0 }} />
                  <span style={{ lineHeight: 1.35 }}>{toast.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                  aria-label="Dismiss notification"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Native In-App Confirm Dialog */}
      {currentConfirm && (
        <div
          role="presentation"
          onClick={() => closeCurrentConfirm(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 4600,
            background: 'rgba(15, 23, 42, 0.52)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="zp-site-confirm-title"
            aria-describedby="zp-site-confirm-desc"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '400px',
              background: '#FFFFFF',
              borderRadius: '22px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 24px 48px rgba(15, 23, 42, 0.24)',
              padding: '22px 20px 18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '18px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: isDanger ? '#FEF2F2' : '#F5F3FF',
                  border: `1px solid ${isDanger ? '#FECACA' : '#DDD6FE'}`,
                  color: isDanger ? '#DC2626' : '#7C3AED',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <AlertTriangle size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3
                  id="zp-site-confirm-title"
                  style={{
                    margin: '0 0 4px',
                    fontSize: '16.5px',
                    fontWeight: 800,
                    color: '#0F172A',
                    lineHeight: 1.25,
                  }}
                >
                  {currentConfirm.title || (isDanger ? 'Confirm Action' : 'Please Confirm')}
                </h3>
                <p
                  id="zp-site-confirm-desc"
                  style={{
                    margin: 0,
                    fontSize: '13.5px',
                    color: '#475569',
                    lineHeight: 1.5,
                  }}
                >
                  {currentConfirm.message}
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => closeCurrentConfirm(false)}
                style={{
                  height: '42px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {currentConfirm.cancelText || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => closeCurrentConfirm(true)}
                style={{
                  height: '42px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isDanger
                    ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)'
                    : 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: isDanger
                    ? '0 6px 16px rgba(220, 38, 38, 0.28)'
                    : '0 6px 16px rgba(109, 40, 217, 0.28)',
                }}
              >
                {currentConfirm.confirmText || (isDanger ? 'Confirm' : 'Continue')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
};
