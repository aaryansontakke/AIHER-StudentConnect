import type { ReactNode } from 'react';
import type { ApplicationStatus } from '../types';
import { CheckCircle2, Info, X } from 'lucide-react';

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Draft: 'bg-zinc-100 text-zinc-700 border-zinc-300',
  Submitted: 'bg-brand-50 text-brand-700 border-brand-200',
  'Under Review': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Awaiting Clarification': 'bg-amber-50 text-amber-800 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Completed: 'bg-slate-900 text-white border-slate-900',
};

export function StatusBadge({
  status,
  className = '',
}: {
  status: ApplicationStatus | string;
  className?: string;
}) {
  const styles =
    STATUS_STYLES[status as ApplicationStatus] ??
    'bg-zinc-100 text-zinc-700 border-zinc-300';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
}

export function MonoTag({
  children,
  tone = 'purple',
}: {
  children: ReactNode;
  tone?: 'purple' | 'grey' | 'dark';
}) {
  const toneClass =
    tone === 'dark'
      ? 'border-ink bg-ink text-white'
      : tone === 'grey'
      ? 'border-line-strong bg-white text-ink-soft'
      : 'border-brand-300 bg-brand-50/90 text-brand-700';
  return (
    <span
      className={`font-mono-tag inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-medium uppercase ${toneClass}`}
    >
      [ {children} ]
    </span>
  );
}

export function DemoNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5 text-xs text-ink-soft">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
      <p className="leading-relaxed">
        <span className="font-semibold text-brand-800">First-Draft Note:</span> {message}
      </p>
    </div>
  );
}

export function PageHeader({
  tag,
  title,
  description,
  actions,
}: {
  tag: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        <MonoTag>{tag}</MonoTag>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function ToastBanner({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  if (!message) return null;
  return (
    <div
      className="helpdesk-window-open fixed top-20 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-2xl border-[1.5px] border-ink bg-white px-4 py-3 text-xs font-medium text-ink shadow-[0_8px_24px_-8px_rgba(22,20,31,0.32),0_3px_0_#16141f] sm:right-6 sm:max-w-sm sm:text-sm print:hidden"
      role="status"
      aria-live="polite"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
      <span className="flex-1 leading-snug">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-full p-1 text-ink-muted hover:bg-brand-50 hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
