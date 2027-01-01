import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  FolderKanban,
  LineChart,
  MessageSquareWarning,
  XCircle,
} from 'lucide-react';
import { getCategoryLabel } from '../data/mockData';
import type {
  ApplicationRecord,
  LetterCategoryId,
  NavRoute,
  NotificationItem,
  QuickActionConfig,
  StudentProfile,
} from '../types';
import { MonoTag, StatusBadge } from '../components/ui';

interface QuickAction {
  title: string;
  subtitle: string;
  icon: typeof FilePlus2;
  onClick: () => void;
  highlight?: boolean;
}

const ACTION_ICONS: Record<string, typeof FilePlus2> = {
  'qa-pub': BookOpen,
  'qa-doc': FileText,
  'qa-letter': FilePlus2,
  'qa-perm': CalendarCheck,
  'qa-grv': MessageSquareWarning,
  'qa-perf': LineChart,
  'qa-apps': FolderKanban,
  'qa-ai': Bot,
};

export function DashboardPage({
  profile,
  photoURL,
  applications,
  notifications,
  quickActionsConfig,
  onNavigate,
  onOpenLetterCategory,
  onInspectApplication,
  onOpenHelpdesk,
}: {
  profile: StudentProfile;
  photoURL?: string;
  applications: ApplicationRecord[];
  notifications: NotificationItem[];
  quickActionsConfig: QuickActionConfig[];
  onNavigate: (route: NavRoute) => void;
  onOpenLetterCategory: (category: LetterCategoryId) => void;
  onInspectApplication: (app: ApplicationRecord) => void;
  onOpenHelpdesk?: () => void;
}) {
  const pendingCount = applications.filter((a) =>
    ['Submitted', 'Under Review', 'Awaiting Clarification'].includes(a.status)
  ).length;
  const approvedCount = applications.filter((a) =>
    ['Approved', 'Completed'].includes(a.status)
  ).length;
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;
  const draftCount = applications.filter((a) => a.status === 'Draft').length;

  const recentApps = applications.slice(0, 5);
  const recentNotifs = notifications.slice(0, 4);

  const quickActions: QuickAction[] = quickActionsConfig
    .filter((qa) => qa.enabled)
    .map((qa) => ({
      title: qa.title,
      subtitle: qa.subtitle,
      icon: ACTION_ICONS[qa.id] ?? FilePlus2,
      highlight: qa.highlight,
      onClick: () => {
        if (qa.actionType === 'helpdesk') {
          if (onOpenHelpdesk) onOpenHelpdesk();
          else onNavigate('helpdesk');
        } else if (qa.actionType === 'letter') {
          onOpenLetterCategory(qa.target as LetterCategoryId);
        } else {
          onNavigate(qa.target as NavRoute);
        }
      },
    }));

  const firstName = profile.name.split(' ')[0];

  return (
    <div className="space-y-8">
      {/* Hero section matching CloudBlitz editorial rhythm in purple/grey/white */}
      <section className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="space-y-5 lg:col-span-7">
          <MonoTag>FOR AIHER STUDENTS · FIRST DRAFT</MonoTag>
          <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            WELCOME BACK,{' '}
            <span className="text-brand-600">{firstName.toUpperCase()}.</span>
            <br />
            YOUR CAMPUS DESK.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-ink-soft sm:text-[15px]">
            Prepare formal letters, request documents, apply for permissions, and track every
            request in one calm, fast student portal. All records in this first draft use{' '}
            <span className="font-semibold text-ink">clearly labelled demo data</span> stored
            locally in your browser.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenLetterCategory('academic')}
              className="btn-pill-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              Write a Letter
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('applications')}
              className="btn-pill-secondary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              Track Applications · {applications.length}
            </button>
          </div>
        </div>

        {/* Profile Summary Card with editorial corner bracket accent */}
        <div className="min-w-0 lg:col-span-5">
          <div className="corner-frame">
            <div className="surface-card relative overflow-hidden">
              <div className="adani-spectrum-bar h-1.5 w-full" />
              <div className="relative z-10 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 shrink-0 rounded-2xl border-[1.5px] border-ink object-cover shadow-[0_3px_0_#16141f]"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-brand-600 font-display text-lg font-bold text-white shadow-[0_3px_0_#16141f]">
                      {profile.name
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-mono-tag text-[10px] font-medium uppercase text-brand-700">
                      Student Profile · Demo
                    </div>
                    <h2 className="font-display truncate text-lg font-bold text-ink">
                      {profile.name}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-700">
                  {draftCount} Draft{draftCount === 1 ? '' : 's'}
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-line pt-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">
                    Enrollment No.
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">{profile.enrollmentNo}</dd>
                </div>
                <div>
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">
                    Semester
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">{profile.semester}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">
                    Department (Placeholder)
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink-soft">{profile.department}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                <span className="text-ink-muted">{profile.academicYear}</span>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="font-semibold text-brand-700 hover:text-brand-900"
                >
                  View profile →
                </button>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Summary KPI Row */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('applications')}
          className="surface-card surface-card-hover p-4 text-left sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[11px] uppercase text-ink-muted">Pending</span>
            <Clock className="h-4 w-4 text-brand-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-ink">{pendingCount}</div>
          <p className="mt-1 text-xs text-ink-muted">Submitted / under review</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('applications')}
          className="surface-card surface-card-hover p-4 text-left sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[11px] uppercase text-ink-muted">Approved</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-ink">{approvedCount}</div>
          <p className="mt-1 text-xs text-ink-muted">Approved or completed</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('applications')}
          className="surface-card surface-card-hover p-4 text-left sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[11px] uppercase text-ink-muted">Rejected</span>
            <XCircle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-ink">{rejectedCount}</div>
          <p className="mt-1 text-xs text-ink-muted">Check remarks for next steps</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('applications')}
          className="surface-card surface-card-hover p-4 text-left sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[11px] uppercase text-ink-muted">Saved Drafts</span>
            <FilePlus2 className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-ink">{draftCount}</div>
          <p className="mt-1 text-xs text-ink-muted">Editable before submitting</p>
        </button>
      </section>

      {/* 8 Quick Actions */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Quick Actions</h2>
            <p className="text-xs text-ink-muted">
              Jump straight to the most common student services.
            </p>
          </div>
          <MonoTag tone="grey">{quickActions.length} SERVICES</MonoTag>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.title}
                type="button"
                onClick={action.onClick}
                className={`surface-card surface-card-hover group flex items-start gap-3 p-4 text-left ${
                  action.highlight ? 'border-brand-300 bg-brand-50/50' : ''
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    action.highlight
                      ? 'border-ink bg-brand-600 text-white'
                      : 'border-line bg-paper text-brand-700 group-hover:border-brand-300 group-hover:bg-brand-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-ink group-hover:text-brand-700">
                    {action.title}
                  </div>
                  <div className="mt-0.5 text-xs text-ink-muted">{action.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Activity & Notifications Split */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Recent Application Activity
              </h2>
              <p className="text-xs text-ink-muted">Click any item to view status history</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('applications')}
              className="text-xs font-semibold text-brand-700 hover:text-brand-900"
            >
              View all →
            </button>
          </div>

          <div className="divide-y divide-line">
            {recentApps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onInspectApplication(app)}
                className="flex w-full flex-col gap-2 px-5 py-3.5 text-left transition hover:bg-brand-50/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                      {app.id}
                    </span>
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-ink-soft">
                      {getCategoryLabel(app.category)}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-sm font-semibold text-ink">{app.subject}</div>
                  <div className="mt-0.5 text-xs text-ink-muted">
                    To: {app.recipient} · Updated {app.lastUpdated}
                  </div>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={app.status} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="surface-card overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Notifications</h2>
              <p className="text-xs text-ink-muted">Demo status updates &amp; notices</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-xs font-semibold text-brand-700 hover:text-brand-900"
            >
              See all →
            </button>
          </div>

          <div className="divide-y divide-line">
            {recentNotifs.map((n) => (
              <div key={n.id} className="flex gap-3 px-5 py-3.5">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    n.read ? 'bg-zinc-300' : 'bg-brand-600'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold text-ink">{n.title}</span>
                    {n.fromAdmin && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{n.message}</p>
                  <span className="font-mono-tag mt-1 block text-[10px] text-ink-muted">
                    {n.category} · {n.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
