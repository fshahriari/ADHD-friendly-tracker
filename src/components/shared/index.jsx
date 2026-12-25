import React from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { DEFAULT_CATEGORIES } from '../../lib/db';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n';
export { CategoryManager, CategoryManagerModal } from './CategoryManager';

// ── Language Switcher ──────────────────────────────────────────────────────
export function LanguageSwitcher({ compact = false }) {
  const language = useSettingsStore((s) => s.language) || 'fa';
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  return (
    <div
      role="group"
      aria-label="Language selector"
      style={{
        display: 'flex',
        gap: 4,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 10,
        padding: 3,
      }}
    >
      {SUPPORTED_LANGUAGES.map((l) => {
        const active = language === l.code;
        return (
          <button
            key={l.code}
            type="button"
            onClick={() => setLanguage(l.code)}
            aria-pressed={active}
            aria-label={l.label}
            style={{
              flex: compact ? 1 : 'unset',
              padding: compact ? '5px 8px' : '6px 12px',
              borderRadius: 7,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: compact ? '0.72rem' : '0.82rem',
              fontWeight: active ? 800 : 600,
              background: active ? 'var(--color-primary-600)' : 'transparent',
              color: active ? '#ffffff' : 'var(--text-secondary)',
              transition: 'all 150ms ease',
            }}
          >
            {compact ? l.short : l.label}
          </button>
        );
      })}
    </div>
  );
}

export const CATEGORY_LABELS = {
  assignment: 'کاری / پروژه',
  work: 'کاری / پروژه',
  project: 'کاری / پروژه',
  personal: 'شخصی',
  exam: 'مهم / ددلاین',
  deadline: 'مهم / ددلاین',
  lecture: 'جلسه / رویداد',
  meeting: 'جلسه / رویداد',
  habit: 'عادت و روتین',
};

export const CATEGORY_ICONS = {
  assignment: '💼',
  work: '💼',
  project: '💼',
  personal: '⭐',
  exam: '🎯',
  deadline: '🎯',
  lecture: '📅',
  meeting: '📅',
  habit: '🔄',
};

export const TASK_CATEGORIES = DEFAULT_CATEGORIES;

export const PRIORITY_LABELS = { high: 'بالا', medium: 'متوسط', low: 'پایین' };
export const ENERGY_LABELS   = { high: 'بالا', medium: 'متوسط', low: 'پایین' };

// ── Category Badge ─────────────────────────────────────────────────────────
export function CategoryBadge({ category, onClick, style = {} }) {
  const customCategories = useSettingsStore((s) => s.customCategories) || DEFAULT_CATEGORIES;
  const normCat = category || 'personal';
  const found = customCategories.find((c) => c.value === normCat);

  const icon = found?.icon || CATEGORY_ICONS[normCat] || '📌';
  const label = found?.label || CATEGORY_LABELS[normCat] || normCat;
  const color = found?.color;

  return (
    <span
      className={`cat-badge cat-${normCat}`}
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        ...(color ? { '--cat-color': color } : {}),
        ...style,
      }}
    >
      {icon} {label}
    </span>
  );
}

// ── Priority Dot ───────────────────────────────────────────────────────────
export function PriorityDot({ priority }) {
  const label = PRIORITY_LABELS[priority] || priority || 'نامشخص';
  return (
    <span
      className={`priority-dot priority-${priority}`}
      role="img"
      title={`اولویت ${label}`}
      aria-label={`اولویت ${label}`}
    />
  );
}

// ── Energy Badge ───────────────────────────────────────────────────────────
export function EnergyBadge({ level }) {
  const icons = { high: '⚡', medium: '🔆', low: '🌙' };
  return (
    <span className={`cat-badge energy-${level}`} style={{ border: '1px solid currentColor' }}>
      {icons[level]} {ENERGY_LABELS[level]}
    </span>
  );
}

// ── Generic Button ─────────────────────────────────────────────────────────
export function Button({ variant = 'primary', size = '', className = '', children, ...props }) {
  return (
    <button className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`} {...props}>
      {children}
    </button>
  );
}

// ── Modal ──────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, maxWidth = '520px' }) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="presentation"
    >
      <div
        className="modal-content surface-glass"
        style={{ maxWidth }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 0' }}>
            <h2 id={titleId} style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h2>
            <button onClick={onClose} className="btn btn-ghost btn-icon btn-sm" aria-label="بستن پنجره">✕</button>
          </div>
        )}
        <div style={{ padding: '16px 20px 20px' }}>{children}</div>
      </div>
    </div>
  );
}

// ── Loading Spinner ────────────────────────────────────────────────────────
export function Spinner({ size = 24, color = 'var(--color-primary-400)', label = 'در حال بارگذاری...' }) {
  return (
    <span role="status" aria-label={label} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ animation: 'spin-slow 1s linear infinite' }}>
        <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2.5" strokeOpacity="0.2" />
        <path d="M12 2a10 10 0 0 1 10 10" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

// ── Empty State ────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📋', title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: '#64748b' }}>
      <div style={{ fontSize: '3rem', marginBottom: '12px' }}>{icon}</div>
      <p style={{ fontSize: '1rem', fontWeight: 600, color: '#94a3b8', margin: '0 0 6px' }}>{title}</p>
      {subtitle && <p style={{ fontSize: '0.85rem', margin: '0 0 16px' }}>{subtitle}</p>}
      {action}
    </div>
  );
}

// ── Toast ──────────────────────────────────────────────────────────────────
let toastTimeout = null;
const toastListeners = new Set();

export function toast(message, type = 'success') {
  toastListeners.forEach((fn) => fn({ message, type, id: Date.now() }));
}

export function ToastContainer() {
  const [toasts, setToasts] = React.useState([]);

  React.useEffect(() => {
    const fn = (t) => {
      setToasts((prev) => [...prev, t]);
      // Subtle haptic cue for deaf / hard-of-hearing users on supported devices
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        if (t.type === 'error') navigator.vibrate([120, 60, 120]);
        else if (t.type === 'warning') navigator.vibrate(100);
      }
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 4000);
    };
    toastListeners.add(fn);
    return () => toastListeners.delete(fn);
  }, []);

  return (
    <div
      role="region"
      aria-label="اعلان‌های سیستم"
      style={{
        position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)',
        zIndex: 999, display: 'flex', flexDirection: 'column', gap: 8,
        minWidth: 260, maxWidth: 'calc(100vw - 32px)',
      }}
    >
      {toasts.map((t) => {
        const isAlert = t.type === 'error' || t.type === 'warning';
        const color = t.type === 'error' ? '#fb7185' : t.type === 'warning' ? '#fbbf24' : '#34d399';
        const borderColor = t.type === 'error'
          ? 'rgba(251,113,133,0.45)'
          : t.type === 'warning'
            ? 'rgba(251,191,36,0.45)'
            : 'rgba(52,211,153,0.45)';
        return (
          <div
            key={t.id}
            role={isAlert ? 'alert' : 'status'}
            aria-live={isAlert ? 'assertive' : 'polite'}
            aria-atomic="true"
            className="animate-slide-up surface-glass"
            style={{
              padding: '10px 14px', borderRadius: 10, fontSize: '0.9rem', fontWeight: 600,
              color, border: `1.5px solid ${borderColor}`,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
              textAlign: 'right',
            }}
          >
            <span>
              <span aria-hidden="true">{t.type === 'error' ? '⚠️ ' : t.type === 'warning' ? '⚡ ' : '✅ '}</span>
              {t.message}
            </span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              aria-label="بستن اعلان"
              style={{
                background: 'none', border: 'none', color, cursor: 'pointer',
                fontSize: '0.85rem', padding: '2px 4px', lineHeight: 1, flexShrink: 0,
              }}
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
