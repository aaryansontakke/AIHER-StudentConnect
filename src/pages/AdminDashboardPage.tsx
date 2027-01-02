import { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  MessageSquareWarning,
  Pencil,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { LETTER_CATEGORIES, formatTodayISO, getCategoryLabel } from '../data/mockData';
import type {
  ApplicationRecord,
  ApplicationStatus,
  GrievanceItem,
  NotificationItem,
  PortalDynamicConfig,
  PublicationItem,
  StudentProfile,
} from '../types';
import { DemoNotice, MonoTag, PageHeader, StatusBadge } from '../components/ui';
import { ScaledA4Frame } from '../components/publicationForms/ScaledA4Frame';
import { RegistrationFeeLetterPreview } from '../components/publicationForms/RegistrationFeeLetterPreview';
import { ProcessingFeesFormPreview } from '../components/publicationForms/ProcessingFeesFormPreview';

type AdminTab =
  | 'analytics'
  | 'applications'
  | 'publications'
  | 'grievances'
  | 'notifications'
  | 'top-bar'
  | 'portal-editor';

const STATUS_FILTER_OPTIONS: (ApplicationStatus | 'all')[] = [
  'all',
  'Submitted',
  'Under Review',
  'Awaiting Clarification',
  'Approved',
  'Rejected',
  'Completed',
];

const INPUT_CLASS =
  'w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100';

export function AdminDashboardPage({
  profile,
  applications,
  publications,
  grievances,
  notifications,
  portalConfig,
  onUpdateApplicationStatus,
  onUpdatePublicationStatus,
  onUpdateGrievanceStatus,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
  onUpdatePortalConfig,
  onResetPortalConfig,
}: {
  profile: StudentProfile;
  applications: ApplicationRecord[];
  publications: PublicationItem[];
  grievances: GrievanceItem[];
  notifications: NotificationItem[];
  portalConfig: PortalDynamicConfig;
  onUpdateApplicationStatus: (
    id: string,
    status: ApplicationStatus,
    remark: string
  ) => void;
  onUpdatePublicationStatus: (id: string, status: PublicationItem['status']) => void;
  onUpdateGrievanceStatus: (
    id: string,
    status: GrievanceItem['status'],
    remark: string
  ) => void;
  onAddAnnouncement: (
    title: string,
    message: string,
    category: NotificationItem['category'],
    isOnAir: boolean
  ) => void;
  onUpdateAnnouncement: (
    id: string,
    patch: {
      title: string;
      message: string;
      category: NotificationItem['category'];
      isOnAir: boolean;
    }
  ) => void;
  onDeleteAnnouncement: (id: string) => void;
  onUpdatePortalConfig: (next: PortalDynamicConfig) => void;
  onResetPortalConfig: () => void;
}) {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [reviewApp, setReviewApp] = useState<ApplicationRecord | null>(null);
  const [adminRemark, setAdminRemark] = useState('');

  // Grievance reply state
  const [grievanceRemarks, setGrievanceRemarks] = useState<Record<string, string>>({});

  // Student Notification sender & editor state
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeCategory, setNoticeCategory] =
    useState<NotificationItem['category']>('Announcement');
  const [noticePopup, setNoticePopup] = useState(true);

  // Dynamic Form PDF Editor state
  const [editorFormKind, setEditorFormKind] = useState<'letter' | 'processing'>('letter');

  const reviewableApps = useMemo(
    () => applications.filter((a) => a.status !== 'Draft'),
    [applications]
  );

  const filteredApps = useMemo(
    () =>
      statusFilter === 'all'
        ? reviewableApps
        : reviewableApps.filter((a) => a.status === statusFilter),
    [reviewableApps, statusFilter]
  );

  const pendingCount = reviewableApps.filter((a) =>
    ['Submitted', 'Under Review'].includes(a.status)
  ).length;
  const clarificationCount = reviewableApps.filter(
    (a) => a.status === 'Awaiting Clarification'
  ).length;
  const approvedCount = reviewableApps.filter((a) =>
    ['Approved', 'Completed'].includes(a.status)
  ).length;
  const rejectedCount = reviewableApps.filter((a) => a.status === 'Rejected').length;
  const openGrievancesCount = grievances.filter((g) => g.status !== 'Completed').length;

  const totalReviewable = reviewableApps.length || 1;
  const approvalRate = Math.round((approvedCount / totalReviewable) * 100);

  const categoryBreakdown = useMemo(
    () =>
      LETTER_CATEGORIES.map((cat) => {
        const count = reviewableApps.filter((a) => a.category === cat.id).length;
        return {
          id: cat.id,
          label: cat.shortLabel,
          count,
          pct: Math.round((count / (reviewableApps.length || 1)) * 100),
        };
      }),
    [reviewableApps]
  );

  const statusBreakdown = useMemo(
    () => [
      {
        label: 'Submitted',
        count: reviewableApps.filter((a) => a.status === 'Submitted').length,
        color: 'bg-brand-500',
      },
      {
        label: 'Under Review',
        count: reviewableApps.filter((a) => a.status === 'Under Review').length,
        color: 'bg-indigo-500',
      },
      {
        label: 'Awaiting Clarification',
        count: clarificationCount,
        color: 'bg-amber-500',
      },
      {
        label: 'Approved / Completed',
        count: approvedCount,
        color: 'bg-emerald-600',
      },
      {
        label: 'Rejected',
        count: rejectedCount,
        color: 'bg-rose-500',
      },
    ],
    [reviewableApps, clarificationCount, approvedCount, rejectedCount]
  );

  const handleApplicationDecision = (status: ApplicationStatus) => {
    if (!reviewApp) return;
    onUpdateApplicationStatus(reviewApp.id, status, adminRemark);
    setAdminRemark('');
    setReviewApp(null);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Category', 'Subject', 'Recipient', 'Status', 'Submitted', 'Updated'];
    const rows = filteredApps.map((a) => [
      a.id,
      getCategoryLabel(a.category),
      `"${a.subject.replace(/"/g, '""')}"`,
      `"${a.recipient.replace(/"/g, '""')}"`,
      a.status,
      a.submittedDate,
      a.lastUpdated,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aiher-applications-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) return;
    if (editingNoticeId) {
      onUpdateAnnouncement(editingNoticeId, {
        title: noticeTitle,
        message: noticeMessage,
        category: noticeCategory,
        isOnAir: noticePopup,
      });
      setEditingNoticeId(null);
    } else {
      onAddAnnouncement(noticeTitle, noticeMessage, noticeCategory, noticePopup);
    }
    setNoticeTitle('');
    setNoticeMessage('');
  };

  const startEditingNotice = (n: NotificationItem) => {
    setEditingNoticeId(n.id);
    setNoticeTitle(n.title);
    setNoticeMessage(n.message);
    setNoticeCategory(n.category);
    setNoticePopup(Boolean(n.isOnAir));
  };

  const tabs: { id: AdminTab; label: string; icon: typeof FileCheck2; count?: number }[] = [
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
    },
    {
      id: 'applications',
      label: 'Application Queue',
      icon: FileCheck2,
      count: pendingCount,
    },
    {
      id: 'publications',
      label: 'Publication & R&D',
      icon: BookOpen,
      count: publications.length,
    },
    {
      id: 'grievances',
      label: 'Grievances',
      icon: MessageSquareWarning,
      count: openGrievancesCount,
    },
    {
      id: 'notifications',
      label: 'Send Notification',
      icon: Bell,
    },
    {
      id: 'top-bar',
      label: 'Top Black Bar',
      icon: ShieldCheck,
    },
    {
      id: 'portal-editor',
      label: 'Buttons & Forms (PDF)',
      icon: SlidersHorizontal,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        tag="ADMIN / FACULTY CONSOLE · DEMO"
        title="Admin Review Dashboard"
        description="Review student letters and applications, verify publication entries, resolve grievances, broadcast announcements, and export reports."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-pill-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        }
      />

      <DemoNotice message="Actions taken here update the shared local demo records immediately—sign out and sign back in as Student to see approvals, remarks, and notices reflected on the student side." />

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[10px] uppercase text-ink-muted">
              Pending Review
            </span>
            <Clock className="h-4 w-4 text-brand-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-ink">{pendingCount}</div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[10px] uppercase text-ink-muted">
              Needs Clarification
            </span>
            <ShieldCheck className="h-4 w-4 text-amber-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-amber-700">
            {clarificationCount}
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[10px] uppercase text-ink-muted">
              Approved / Done
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-emerald-700">
            {approvedCount}
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tag text-[10px] uppercase text-ink-muted">
              Open Grievances
            </span>
            <MessageSquareWarning className="h-4 w-4 text-rose-600" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-ink">
            {openGrievancesCount}
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition sm:text-[13px] ${
                active
                  ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_3px_0_#16141f]'
                  : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
              {typeof t.count === 'number' && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-700'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 0: Admin Analytics */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Applications by Category */}
            <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Requests by Category
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Live distribution across {reviewableApps.length} submitted applications
                  </p>
                </div>
                <MonoTag tone="grey">LIVE METRICS</MonoTag>
              </div>

              <div className="space-y-3">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{cat.label}</span>
                      <span className="font-mono-tag text-[11px] text-ink-muted">
                        {cat.count} ({cat.pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-paper">
                      <div
                        style={{ width: `${Math.max(cat.pct, cat.count > 0 ? 6 : 0)}%` }}
                        className="h-full rounded-full bg-brand-600 transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resolution & Status Breakdown */}
            <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-5">
              <div className="border-b border-line pb-3">
                <h2 className="font-display text-base font-bold text-ink">
                  Approval &amp; Status Breakdown
                </h2>
                <p className="text-xs text-ink-muted">
                  Overall approval rate:{' '}
                  <strong className="text-emerald-700">{approvalRate}%</strong>
                </p>
              </div>

              {/* Stacked bar */}
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-zinc-100">
                {statusBreakdown.map((s) =>
                  s.count > 0 ? (
                    <div
                      key={s.label}
                      style={{ width: `${(s.count / totalReviewable) * 100}%` }}
                      className={`${s.color} h-full transition-all`}
                      title={`${s.label}: ${s.count}`}
                    />
                  ) : null
                )}
              </div>

              <div className="space-y-2 pt-1">
                {statusBreakdown.map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between rounded-xl border border-line bg-paper/60 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-ink">
                      <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                      {s.label}
                    </span>
                    <span className="font-display text-sm font-bold text-ink">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Publications & Grievances Summary */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="surface-card p-5">
              <div className="font-mono-tag text-[10px] uppercase text-ink-muted">
                Publications &amp; R&amp;D Pipeline
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-paper p-3">
                  <div className="font-display text-2xl font-bold text-ink">
                    {publications.length}
                  </div>
                  <div className="text-[11px] text-ink-muted">Total Logged</div>
                </div>
                <div className="rounded-xl bg-paper p-3">
                  <div className="font-display text-2xl font-bold text-brand-700">
                    {publications.filter((p) => p.status === 'Under Review').length}
                  </div>
                  <div className="text-[11px] text-ink-muted">Under Review</div>
                </div>
                <div className="rounded-xl bg-paper p-3">
                  <div className="font-display text-2xl font-bold text-emerald-700">
                    {publications.filter((p) => p.status === 'Approved').length}
                  </div>
                  <div className="text-[11px] text-ink-muted">Approved</div>
                </div>
              </div>
            </div>

            <div className="surface-card p-5">
              <div className="font-mono-tag text-[10px] uppercase text-ink-muted">
                Grievance Resolution Health
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-paper p-3">
                  <div className="font-display text-2xl font-bold text-ink">
                    {grievances.length}
                  </div>
                  <div className="text-[11px] text-ink-muted">Total Tickets</div>
                </div>
                <div className="rounded-xl bg-paper p-3">
                  <div className="font-display text-2xl font-bold text-amber-700">
                    {openGrievancesCount}
                  </div>
                  <div className="text-[11px] text-ink-muted">Open</div>
                </div>
                <div className="rounded-xl bg-paper p-3">
                  <div className="font-display text-2xl font-bold text-emerald-700">
                    {grievances.filter((g) => g.status === 'Completed').length}
                  </div>
                  <div className="text-[11px] text-ink-muted">Resolved</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: Application & Letter Review Queue */}
      {tab === 'applications' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setStatusFilter(opt)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  statusFilter === opt
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line-strong bg-white text-ink-soft hover:border-brand-300'
                }`}
              >
                {opt === 'all' ? 'All' : opt}
              </button>
            ))}
          </div>

          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-line bg-paper">
                  <tr className="font-mono-tag text-[10px] uppercase text-ink-muted">
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Subject &amp; Category</th>
                    <th className="px-4 py-3 font-medium">Recipient</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-sm text-ink-muted">
                        No applications match this status filter.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.map((app) => (
                      <tr key={app.id} className="bg-white hover:bg-brand-50/40">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono-tag text-xs font-medium text-brand-700">
                          {app.id}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-ink">{app.subject}</div>
                          <div className="mt-0.5 text-xs text-ink-muted">
                            {getCategoryLabel(app.category)} · Submitted {app.submittedDate}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-soft">{app.recipient}</td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setReviewApp(app);
                              setAdminRemark('');
                            }}
                            className="rounded-full border border-brand-300 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            Review →
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Publication & R&D Verification */}
      {tab === 'publications' && (
        <div className="space-y-3">
          {publications.map((pub) => (
            <div
              key={pub.id}
              className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                    {pub.id}
                  </span>
                  <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-800">
                    {pub.type}
                  </span>
                  <StatusBadge status={pub.status} />
                </div>
                <div className="font-display text-base font-bold text-ink">{pub.title}</div>
                <div className="text-xs text-ink-muted">
                  {pub.venue} · Authors: {pub.authors} · Ref: {pub.doiOrRef}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onUpdatePublicationStatus(pub.id, 'Under Review')}
                  className="btn-pill-secondary px-3 py-1.5 text-xs font-semibold"
                >
                  Mark Under Review
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePublicationStatus(pub.id, 'Approved')}
                  className="btn-pill-primary px-3.5 py-1.5 text-xs font-semibold"
                >
                  Approve Entry
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Grievance Resolution */}
      {tab === 'grievances' && (
        <div className="space-y-4">
          {grievances.map((g) => (
            <div key={g.id} className="surface-card space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                    {g.id}
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                    {g.category}
                  </span>
                </div>
                <StatusBadge status={g.status} />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ink">{g.topic}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{g.summary}</p>
                <p className="mt-1.5 text-[11px] text-ink-muted">
                  Latest remark: <span className="font-medium text-ink">{g.lastRemark}</span>
                </p>
              </div>
              <div className="flex flex-col gap-2 border-t border-line pt-3 sm:flex-row">
                <input
                  type="text"
                  value={grievanceRemarks[g.id] ?? ''}
                  onChange={(e) =>
                    setGrievanceRemarks((prev) => ({ ...prev, [g.id]: e.target.value }))
                  }
                  placeholder="Write official response or resolution note..."
                  className={INPUT_CLASS}
                />
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateGrievanceStatus(
                        g.id,
                        'Awaiting Clarification',
                        grievanceRemarks[g.id] ?? ''
                      );
                      setGrievanceRemarks((prev) => ({ ...prev, [g.id]: '' }));
                    }}
                    className="btn-pill-secondary px-3 py-1.5 text-xs font-semibold"
                  >
                    Ask Clarification
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateGrievanceStatus(
                        g.id,
                        'Completed',
                        grievanceRemarks[g.id] ?? ''
                      );
                      setGrievanceRemarks((prev) => ({ ...prev, [g.id]: '' }));
                    }}
                    className="btn-pill-primary px-3.5 py-1.5 text-xs font-semibold"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: Send, Edit & Delete Notifications */}
      {tab === 'notifications' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSendNotification}
            className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  {editingNoticeId
                    ? 'Edit Notification'
                    : 'Send Notification to Students'}
                </h2>
                <p className="text-xs text-ink-muted">
                  Delivered directly to the Student Notifications bell and Dashboard feed.
                </p>
              </div>
              {editingNoticeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoticeId(null);
                    setNoticeTitle('');
                    setNoticeMessage('');
                  }}
                  className="text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs font-semibold text-ink">Title</span>
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g. R&D Fee Submission Window Extended"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-ink">Category</span>
                <select
                  value={noticeCategory}
                  onChange={(e) =>
                    setNoticeCategory(e.target.value as NotificationItem['category'])
                  }
                  className={INPUT_CLASS}
                >
                  <option value="Announcement">Announcement</option>
                  <option value="Reminder">Reminder</option>
                  <option value="Document">Document</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Message</span>
              <textarea
                rows={4}
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                placeholder="Write clear instructions, dates, or links for students..."
                className={INPUT_CLASS}
              />
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50/60 px-3.5 py-2.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={noticePopup}
                onChange={(e) => setNoticePopup(e.target.checked)}
                className="h-4 w-4 rounded border-line-strong text-brand-600 focus:ring-brand-500"
              />
              <span>
                Also show a <strong className="font-semibold text-brand-800">Popup Alert</strong>{' '}
                on the Student Portal with an <strong className="text-rose-600">ADMIN</strong> badge
              </span>
            </label>

            <button
              type="submit"
              className="btn-pill-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold sm:text-sm"
            >
              <Send className="h-4 w-4" />
              {editingNoticeId ? 'Save Changes' : 'Send Notification'}
            </button>
          </form>

          {/* Existing Notifications List (Edit / Delete) */}
          <div className="surface-card space-y-3 p-5 sm:p-6 lg:col-span-6">
            <div className="border-b border-line pb-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Existing Notifications ({notifications.length})
              </h2>
              <p className="text-xs text-ink-muted">
                Edit or delete any existing notification sent to students.
              </p>
            </div>

            {notifications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-ink-muted">
                No notifications found.
              </div>
            ) : (
              <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3.5 text-xs ${
                      editingNoticeId === n.id
                        ? 'border-brand-500 bg-brand-50/60'
                        : 'border-line bg-paper/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-ink">{n.title}</span>
                          {n.fromAdmin && (
                            <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                              ADMIN
                            </span>
                          )}
                          <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-ink-muted">
                            {n.category}
                          </span>
                        </div>
                        <p className="mt-1 text-ink-soft">{n.message}</p>
                        <span className="font-mono-tag mt-1 block text-[10px] text-ink-muted">
                          {n.timestamp}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditingNotice(n)}
                          className="rounded-lg border border-line bg-white p-1.5 text-ink-soft hover:border-brand-300 hover:text-brand-700"
                          title="Edit notification"
                          aria-label="Edit notification"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingNoticeId === n.id) setEditingNoticeId(null);
                            onDeleteAnnouncement(n.id);
                          }}
                          className="rounded-lg border border-line bg-white p-1.5 text-ink-soft hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                          title="Delete notification"
                          aria-label="Delete notification"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4B: Dynamic Top Black Bar (Completely Separate) */}
      {tab === 'top-bar' && (
        <div className="surface-card max-w-2xl space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Top Status / Maintenance Bar
              </h2>
              <p className="text-xs text-ink-muted">
                Hidden by default. Turn ON only when you want to show scheduled maintenance or an
                urgent campus-wide bar at the top of every page.
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={Boolean(portalConfig.topBanner?.enabled)}
                onChange={(e) =>
                  onUpdatePortalConfig({
                    ...portalConfig,
                    topBanner: {
                      enabled: e.target.checked,
                      label: portalConfig.topBanner?.label ?? 'SCHEDULED MAINTENANCE',
                      message:
                        portalConfig.topBanner?.message ??
                        'Portal maintenance tonight from 11:00 PM to 11:30 PM IST.',
                      tone: portalConfig.topBanner?.tone ?? 'maintenance',
                    },
                  })
                }
                className="h-4 w-4 rounded border-line-strong text-brand-600"
              />
              {portalConfig.topBanner?.enabled ? 'Visible (ON)' : 'Hidden (OFF)'}
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1">
              <span className="text-xs font-semibold text-ink">Badge Label</span>
              <input
                type="text"
                value={portalConfig.topBanner?.label ?? 'SCHEDULED MAINTENANCE'}
                onChange={(e) =>
                  onUpdatePortalConfig({
                    ...portalConfig,
                    topBanner: {
                      enabled: Boolean(portalConfig.topBanner?.enabled),
                      label: e.target.value,
                      message: portalConfig.topBanner?.message ?? '',
                      tone: portalConfig.topBanner?.tone ?? 'maintenance',
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold text-ink">Bar Style</span>
              <select
                value={portalConfig.topBanner?.tone ?? 'maintenance'}
                onChange={(e) =>
                  onUpdatePortalConfig({
                    ...portalConfig,
                    topBanner: {
                      enabled: Boolean(portalConfig.topBanner?.enabled),
                      label: portalConfig.topBanner?.label ?? 'NOTICE',
                      message: portalConfig.topBanner?.message ?? '',
                      tone: e.target.value as 'info' | 'maintenance' | 'urgent',
                    },
                  })
                }
                className={INPUT_CLASS}
              >
                <option value="info">Dark Notice</option>
                <option value="maintenance">Amber Maintenance</option>
                <option value="urgent">Red Urgent Alert</option>
              </select>
            </label>
            <label className="space-y-1 sm:col-span-3">
              <span className="text-xs font-semibold text-ink">Banner Message</span>
              <input
                type="text"
                value={portalConfig.topBanner?.message ?? ''}
                onChange={(e) =>
                  onUpdatePortalConfig({
                    ...portalConfig,
                    topBanner: {
                      enabled: Boolean(portalConfig.topBanner?.enabled),
                      label: portalConfig.topBanner?.label ?? 'NOTICE',
                      message: e.target.value,
                      tone: portalConfig.topBanner?.tone ?? 'maintenance',
                    },
                  })
                }
                placeholder="e.g. Scheduled maintenance tonight 11:00 PM – 11:30 PM IST."
                className={INPUT_CLASS}
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 5: Dynamic Buttons & Forms PDF Editor */}
      {tab === 'portal-editor' && (
        <div className="space-y-6">
          {/* Section A: Dashboard Quick-Action Buttons Editor */}
          <div className="surface-card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Student Dashboard Buttons
                </h2>
                <p className="text-xs text-ink-muted">
                  Edit button titles, subtitles, or toggle visibility—changes sync live to the
                  Student Portal.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetPortalConfig}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-paper hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Defaults
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {portalConfig.quickActions.map((qa, idx) => (
                <div
                  key={qa.id}
                  className={`space-y-2.5 rounded-2xl border p-3.5 ${
                    qa.enabled ? 'border-line bg-paper/60' : 'border-dashed border-line bg-zinc-50 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tag text-[10px] font-medium uppercase text-brand-700">
                      Button {idx + 1} · {qa.target}
                    </span>
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={qa.enabled}
                        onChange={(e) => {
                          const next = portalConfig.quickActions.map((item) =>
                            item.id === qa.id ? { ...item, enabled: e.target.checked } : item
                          );
                          onUpdatePortalConfig({ ...portalConfig, quickActions: next });
                        }}
                        className="h-4 w-4 rounded border-line-strong text-brand-600"
                      />
                      Visible
                    </label>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={qa.title}
                      onChange={(e) => {
                        const next = portalConfig.quickActions.map((item) =>
                          item.id === qa.id ? { ...item, title: e.target.value } : item
                        );
                        onUpdatePortalConfig({ ...portalConfig, quickActions: next });
                      }}
                      placeholder="Button title"
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={qa.subtitle}
                      onChange={(e) => {
                        const next = portalConfig.quickActions.map((item) =>
                          item.id === qa.id ? { ...item, subtitle: e.target.value } : item
                        );
                        onUpdatePortalConfig({ ...portalConfig, quickActions: next });
                      }}
                      placeholder="Button subtitle"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section B: Forms & Live A4 PDF Preview */}
          <div className="grid gap-6 xl:grid-cols-12">
            <div className="surface-card min-w-0 space-y-4 p-4 sm:p-5 xl:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Official Forms &amp; PDF Template
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Updates apply immediately to both Admin &amp; Student PDF previews.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-paper p-1">
                <button
                  type="button"
                  onClick={() => setEditorFormKind('letter')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    editorFormKind === 'letter'
                      ? 'border border-ink bg-white text-ink shadow-[0_2px_0_#16141f]'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  Approval Letter
                </button>
                <button
                  type="button"
                  onClick={() => setEditorFormKind('processing')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    editorFormKind === 'processing'
                      ? 'border border-ink bg-white text-ink shadow-[0_2px_0_#16141f]'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  Processing Form
                </button>
              </div>

              {editorFormKind === 'letter' ? (
                <div className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Faculty Header</span>
                    <input
                      type="text"
                      value={portalConfig.registrationLetter.facultyTitle}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          registrationLetter: {
                            ...portalConfig.registrationLetter,
                            facultyTitle: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Faculty Subtitle</span>
                    <input
                      type="text"
                      value={portalConfig.registrationLetter.facultySubtitle}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          registrationLetter: {
                            ...portalConfig.registrationLetter,
                            facultySubtitle: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Recipient Block</span>
                    <textarea
                      rows={3}
                      value={portalConfig.registrationLetter.recipientLines}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          registrationLetter: {
                            ...portalConfig.registrationLetter,
                            recipientLines: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Subject Line</span>
                    <input
                      type="text"
                      value={portalConfig.registrationLetter.subjectLine}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          registrationLetter: {
                            ...portalConfig.registrationLetter,
                            subjectLine: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">
                      Checklist Items (one per line)
                    </span>
                    <textarea
                      rows={5}
                      value={portalConfig.registrationLetter.checklistLines.join('\n')}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          registrationLetter: {
                            ...portalConfig.registrationLetter,
                            checklistLines: e.target.value.split('\n'),
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">University Title</span>
                    <input
                      type="text"
                      value={portalConfig.processingForm.universityTitle}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          processingForm: {
                            ...portalConfig.processingForm,
                            universityTitle: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Department Subtitle</span>
                    <input
                      type="text"
                      value={portalConfig.processingForm.departmentSubtitle}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          processingForm: {
                            ...portalConfig.processingForm,
                            departmentSubtitle: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Form Title</span>
                    <input
                      type="text"
                      value={portalConfig.processingForm.formTitle}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          processingForm: {
                            ...portalConfig.processingForm,
                            formTitle: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Declaration Text</span>
                    <textarea
                      rows={4}
                      value={portalConfig.processingForm.declarationText}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          processingForm: {
                            ...portalConfig.processingForm,
                            declarationText: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Contact Email</span>
                    <input
                      type="text"
                      value={portalConfig.processingForm.contactEmail}
                      onChange={(e) =>
                        onUpdatePortalConfig({
                          ...portalConfig,
                          processingForm: {
                            ...portalConfig.processingForm,
                            contactEmail: e.target.value,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              )}

              <div className="flex justify-end border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-pill-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
                >
                  <Printer className="h-4 w-4" />
                  Preview / Print PDF
                </button>
              </div>
            </div>

            {/* Live A4 PDF Preview */}
            <div className="min-w-0 space-y-3 xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <MonoTag tone="grey">ADMIN LIVE A4 PDF PREVIEW</MonoTag>
                <span className="text-xs text-ink-muted">Syncs live to Student Portal</span>
              </div>
              <div className="rounded-2xl border border-line bg-zinc-200/70 p-2 sm:p-4">
                <ScaledA4Frame>
                  {editorFormKind === 'letter' ? (
                    <RegistrationFeeLetterPreview
                      templateConfig={portalConfig.registrationLetter}
                      data={{
                        date: formatTodayISO(),
                        studentName: profile.name,
                        enrollmentNo: profile.enrollmentNo,
                        department: profile.department,
                        researchSupervisor: profile.mentor,
                        manuscriptTitle: 'Sample Research Manuscript Title (Live Preview)',
                        journalOrConferenceName: 'IEEE International Conference',
                        organizerOrPublisher: 'IEEE',
                        indexing: ['Scopus'],
                        paperId: 'MS-2026-101',
                        conferenceDate: '15 Nov 2026',
                        venueAndMode: 'Hybrid',
                        registrationFee: '₹ 8,500',
                        supervisorSignatureName: profile.mentor,
                      }}
                    />
                  ) : (
                    <ProcessingFeesFormPreview
                      templateConfig={portalConfig.processingForm}
                      data={{
                        nameOfApplicant: profile.name,
                        category: 'UG',
                        employeeId: profile.enrollmentNo,
                        titleOfManuscript: 'Sample Research Manuscript Title (Live Preview)',
                        manuscriptId: 'MS-2026-101',
                        journalName: 'IEEE Proceedings',
                        articleType: 'Conference Proceedings',
                        department: profile.department,
                        institute: 'Faculty of Engineering and Technology, AIHER',
                        mobileNo: profile.phone,
                        emailId: profile.email,
                        processingFeeAmount: '₹ 8,500',
                        indexingScopus: 'Yes (Scopus)',
                        checklist: {
                          titlePage: true,
                          acceptedManuscript: true,
                          acceptanceLetterBank: false,
                          publisherPan: false,
                        },
                      }}
                    />
                  )}
                </ScaledA4Frame>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Application Review Modal */}
      {reviewApp && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setReviewApp(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-line bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="space-y-1">
                <MonoTag>{reviewApp.id}</MonoTag>
                <h2 className="font-display text-lg font-bold text-ink">{reviewApp.subject}</h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewApp(null)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-brand-50 hover:text-ink"
                aria-label="Close review drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={reviewApp.status} />
                <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs text-ink-soft">
                  {getCategoryLabel(reviewApp.category)}
                </span>
              </div>

              <div className="whitespace-pre-wrap rounded-xl border border-line bg-paper p-4 text-xs leading-relaxed text-ink-soft">
                {reviewApp.body}
              </div>

              {(reviewApp.attachmentUrl || reviewApp.attachmentName) && (
                <div className="flex items-center justify-between rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs">
                  <span className="truncate font-medium text-ink">
                    Attachment: {reviewApp.attachmentName || 'Uploaded Document'}
                  </span>
                  {reviewApp.attachmentUrl && (
                    <a
                      href={reviewApp.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 font-semibold text-brand-700 underline hover:text-brand-900"
                    >
                      Open PDF ↗
                    </a>
                  )}
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-ink">
                  Official Remark (visible to student)
                </span>
                <textarea
                  rows={3}
                  value={adminRemark}
                  onChange={(e) => setAdminRemark(e.target.value)}
                  placeholder="Add approval notes, requested documents, or reason for rejection..."
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper px-5 py-3.5">
              <button
                type="button"
                onClick={() => handleApplicationDecision('Rejected')}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleApplicationDecision('Awaiting Clarification')}
                  className="btn-pill-secondary px-3.5 py-2 text-xs font-semibold"
                >
                  Request Clarification
                </button>
                <button
                  type="button"
                  onClick={() => handleApplicationDecision('Approved')}
                  className="btn-pill-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
