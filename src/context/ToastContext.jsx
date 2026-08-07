import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

/* ─── Types ──────────────────────────────────────────────────── */
// toast(msg, options)  → options: { type: 'success'|'error'|'warning'|'info', duration: ms }
// confirm(msg, options) → returns Promise<boolean>

const ToastContext = createContext(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
    return ctx;
};

/* ─── Config ─────────────────────────────────────────────────── */
const CONFIGS = {
    success: { color: '#22C55E', bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.25)',  Icon: CheckCircle },
    error:   { color: '#EF4444', bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.25)',  Icon: XCircle },
    warning: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', Icon: AlertTriangle },
    info:    { color: '#00B4D8', bg: 'rgba(0,180,216,0.12)',  border: 'rgba(0,180,216,0.25)',  Icon: Info },
};

/* ─── Single Toast Item ──────────────────────────────────────── */
const ToastItem = ({ id, message, type = 'info', onRemove }) => {
    const [exiting, setExiting] = React.useState(false);
    const cfg = CONFIGS[type] || CONFIGS.info;
    const { Icon } = cfg;

    const dismiss = useCallback(() => {
        setExiting(true);
        setTimeout(() => onRemove(id), 300);
    }, [id, onRemove]);

    return (
        <div
            style={{
                display: 'flex', alignItems: 'flex-start', gap: '10px',
                padding: '12px 14px',
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                borderRadius: '10px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                minWidth: '260px', maxWidth: '360px',
                animation: exiting
                    ? 'toastOut 0.3s ease forwards'
                    : 'toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards',
                position: 'relative',
            }}
        >
            <Icon size={18} color={cfg.color} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span style={{
                flex: 1, fontSize: '0.875rem', lineHeight: 1.45,
                color: '#F5F5F5', fontFamily: 'Inter, system-ui, sans-serif',
                fontWeight: 500,
            }}>
                {message}
            </span>
            <button
                onClick={dismiss}
                style={{
                    background: 'none', border: 'none', padding: '2px',
                    color: 'rgba(255,255,255,0.35)', cursor: 'pointer',
                    flexShrink: 0, display: 'flex', alignItems: 'center',
                    minHeight: 'unset', minWidth: 'unset',
                }}
            >
                <X size={14} />
            </button>
        </div>
    );
};

/* ─── Confirm Dialog ─────────────────────────────────────────── */
const ConfirmDialog = ({ message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, onConfirm, onCancel }) => {
    const [exiting, setExiting] = React.useState(false);

    const handleConfirm = () => { setExiting(true); setTimeout(onConfirm, 200); };
    const handleCancel  = () => { setExiting(true); setTimeout(onCancel, 200); };

    return (
        <div
            onClick={handleCancel}
            style={{
                position: 'fixed', inset: 0, zIndex: 1000,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '1.5rem',
                background: exiting ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.6)',
                backdropFilter: exiting ? 'blur(0px)' : 'blur(4px)',
                transition: 'background 0.2s, backdrop-filter 0.2s',
            }}
        >
            <div
                onClick={e => e.stopPropagation()}
                style={{
                    background: '#1E1E1E',
                    border: '1px solid #333',
                    borderRadius: '14px',
                    padding: '1.5rem',
                    maxWidth: '340px', width: '100%',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
                    animation: exiting ? 'toastOut 0.2s ease forwards' : 'confirmIn 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards',
                }}
            >
                <p style={{
                    color: '#F5F5F5', fontSize: '0.95rem',
                    lineHeight: 1.5, marginBottom: '1.25rem',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    fontWeight: 500,
                }}>
                    {message}
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                    <button
                        onClick={handleCancel}
                        style={{
                            padding: '0.55rem 1rem', borderRadius: '8px',
                            background: 'transparent', border: '1px solid #444',
                            color: '#A0A0A0', cursor: 'pointer', fontSize: '0.875rem',
                            fontWeight: 600, fontFamily: 'Inter, system-ui, sans-serif',
                            minHeight: '40px', transition: 'border-color 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = '#666'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = '#444'}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        onClick={handleConfirm}
                        style={{
                            padding: '0.55rem 1.25rem', borderRadius: '8px',
                            background: danger ? '#EF4444' : 'var(--accent-primary, #00B4D8)',
                            border: 'none',
                            color: danger ? '#fff' : '#000',
                            cursor: 'pointer', fontSize: '0.875rem',
                            fontWeight: 700, fontFamily: 'Inter, system-ui, sans-serif',
                            minHeight: '40px', transition: 'opacity 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ─── Provider ───────────────────────────────────────────────── */
export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const [dialog, setDialog] = useState(null);
    const counterRef = useRef(0);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const addToast = useCallback((message, type = 'info', duration = 3500) => {
        const id = ++counterRef.current;
        setToasts(prev => [...prev, { id, message, type }]);
        if (duration > 0) setTimeout(() => removeToast(id), duration);
    }, [removeToast]);

    // Convenience methods
    const toast = {
        success: (msg, dur) => addToast(msg, 'success', dur),
        error:   (msg, dur) => addToast(msg, 'error',   dur ?? 5000),
        warning: (msg, dur) => addToast(msg, 'warning', dur),
        info:    (msg, dur) => addToast(msg, 'info',    dur),
    };

    // Async confirm — returns Promise<boolean>
    const confirm = useCallback((message, options = {}) => {
        return new Promise((resolve) => {
            setDialog({
                message,
                confirmLabel: options.confirmLabel || 'Confirm',
                cancelLabel:  options.cancelLabel  || 'Cancel',
                danger:       options.danger       || false,
                onConfirm: () => { setDialog(null); resolve(true);  },
                onCancel:  () => { setDialog(null); resolve(false); },
            });
        });
    }, []);

    return (
        <ToastContext.Provider value={{ toast, confirm }}>
            {children}

            {/* Toast stack — sits above the sticky Save bar (z-index 9) and bottom nav (10) */}
            <div style={{
                position: 'fixed', bottom: '140px', left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 200,
                display: 'flex', flexDirection: 'column-reverse', gap: '8px',
                alignItems: 'center',
                pointerEvents: 'none',
            }}>
                {toasts.map(t => (
                    <div key={t.id} style={{ pointerEvents: 'auto' }}>
                        <ToastItem {...t} onRemove={removeToast} />
                    </div>
                ))}
            </div>

            {/* Confirm dialog */}
            {dialog && <ConfirmDialog {...dialog} />}

            {/* Keyframe animations injected once */}
            <style>{`
                @keyframes toastIn {
                    from { opacity: 0; transform: translateY(16px) scale(0.95); }
                    to   { opacity: 1; transform: translateY(0)     scale(1);    }
                }
                @keyframes toastOut {
                    from { opacity: 1; transform: translateY(0)  scale(1);    }
                    to   { opacity: 0; transform: translateY(8px) scale(0.95); }
                }
                @keyframes confirmIn {
                    from { opacity: 0; transform: scale(0.92); }
                    to   { opacity: 1; transform: scale(1);     }
                }
            `}</style>
        </ToastContext.Provider>
    );
};
