import { useMemo, useState } from 'react';
import {
  FileEdit,
  Filter,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { LETTER_CATEGORIES, getCategoryLabel } from '../data/mockData';
import type {
  ApplicationRecord,
  ApplicationStatus,
  LetterCategoryId,
  PortalSettings,
} from '../types';
import { DemoNotice, MonoTag, PageHeader, StatusBadge } from '../components/ui';

const ALL_STATUSES: ApplicationStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Awaiting Clarification',
  'Approved',
  'Rejected',
  'Completed',
];

export function ApplicationsPage({
  applications,
  settings,
  selectedApp,
  onSelectApp,
  onEditDraft,
  onDeleteDraft,
  onReplyClarification,
  onWriteNew,
}: {
  applications: ApplicationRecord[];
  settings: PortalSettings;
  selectedApp: ApplicationRecord | null;
  onSelectApp: (app: ApplicationRecord | null) => void;
  onEditDraft: (draft: ApplicationRecord) => void;
  onDeleteDraft: (id: string) => void;
  onReplyClarification: (id: string, message: string) => void;
  onWriteNew: () => void;
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<LetterCategoryId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [replyText, setReplyText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (categoryFilter !== 'all' && app.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.id.toLowerCase().includes(q) ||
        app.subject.toLowerCase().includes(q) ||
        app.recipient.toLowerCase().includes(q)
      );
    });
  }, [applications, search, categoryFilter, statusFilter]);

  const handleSendReply = () => {
    if (!selectedApp || !replyText.trim()) return;
    onReplyClarification(selectedApp.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        tag="APPLICATION TRACKING"
        title="My Applications"
        description="Track every draft, submitted letter, permission, and document request. Filter by category or status, and open any row to inspect its status history and remarks."
        actions={
          <button
            type="button"
            onClick={onWriteNew}
            className="btn-pill-primary px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            + New Letter / Request
          </button>
        }
      />

      <DemoNotice message="Example statuses, tracking IDs, and remarks are local mock records for demonstration. Newly submitted letters from the Letter Centre appear here immediately." />

      {/* Search & Filters */}
      <div className="surface-card flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, subject, or recipient..."
            className="w-full rounded-xl border border-line-strong bg-white py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Filter className="hidden h-4 w-4 text-ink-muted sm:block" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as LetterCategoryId | 'all')}
            aria-label="Filter by category"
            className="rounded-xl border border-line-strong bg-white px-3 py-2 text-xs font-medium text-ink focus:border-brand-600 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {LETTER_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'all')}
            aria-label="Filter by status"
            className="rounded-xl border border-line-strong bg-white px-3 py-2 text-xs font-medium text-ink focus:border-brand-600 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table (Desktop) & Cards (Mobile) */}
      <div className="surface-card overflow-hidden">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-line bg-paper">
              <tr className="font-mono-tag text-[10px] uppercase text-ink-muted">
                <th className="px-4 py-3 font-medium">Application ID</th>
                <th className="px-4 py-3 font-medium">Category &amp; Subject</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Recipient</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-ink-muted">
                    No matching applications found. Try clearing your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => onSelectApp(app)}
                    className={`cursor-pointer transition hover:bg-brand-50/45 ${
                      selectedApp?.id === app.id ? 'bg-brand-50/70' : 'bg-white'
                    }`}
                  >
                    <td
                      className={`whitespace-nowrap px-4 font-mono-tag text-xs font-medium text-brand-700 ${
                        settings.compactTable ? 'py-2' : 'py-3.5'
                      }`}
                    >
                      {app.id}
                    </td>
                    <td className={`px-4 ${settings.compactTable ? 'py-2' : 'py-3.5'}`}>
                      <div className="font-semibold text-ink">{app.subject}</div>
                      <div className="mt-0.5 text-xs text-ink-muted">
                        {getCategoryLabel(app.category)} · {app.subType}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 text-xs text-ink-soft">
                      {app.submittedDate}
                    </td>
                    <td className="px-4 text-xs text-ink-soft">{app.recipient}</td>
                    <td className="whitespace-nowrap px-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 text-xs text-ink-muted">
                      {app.lastUpdated}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-line md:hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No matching applications found.
            </div>
          ) : (
            filtered.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectApp(app)}
                className="block w-full space-y-2 p-4 text-left hover:bg-brand-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                    {app.id}
                  </span>
                  <StatusBadge status={app.status} />
                </div>
                <div className="text-sm font-semibold text-ink">{app.subject}</div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span>{getCategoryLabel(app.category)}</span>
                  <span>To: {app.recipient}</span>
                  <span>Updated: {app.lastUpdated}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Detail Slide-over Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => onSelectApp(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-line bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="space-y-1">
                <MonoTag>{selectedApp.id}</MonoTag>
                <h2 className="font-display text-lg font-bold text-ink">
                  {selectedApp.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectApp(null)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-brand-50 hover:text-ink"
                aria-label="Close application detail"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedApp.status} />
                <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs text-ink-soft">
                  {getCategoryLabel(selectedApp.category)}
                </span>
                {selectedApp.isExampleRecord && (
                  <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-700">
                    Example Record
                  </span>
                )}
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-paper p-3.5 text-xs">
                <div>
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">Recipient</dt>
                  <dd className="mt-0.5 font-medium text-ink">{selectedApp.recipient}</dd>
                </div>
                <div>
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">Submitted</dt>
                  <dd className="mt-0.5 font-medium text-ink">{selectedApp.submittedDate}</dd>
                </div>
                <div>
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">Last Updated</dt>
                  <dd className="mt-0.5 font-medium text-ink">{selectedApp.lastUpdated}</dd>
                </div>
                <div>
                  <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">Attachment</dt>
                  <dd className="mt-0.5 truncate font-medium text-ink">
                    {selectedApp.attachmentUrl ? (
                      <a
                        href={selectedApp.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-brand-700 underline hover:text-brand-900"
                      >
                        {selectedApp.attachmentName || 'View PDF ↗'}
                      </a>
                    ) : (
                      selectedApp.attachmentName ?? 'None'
                    )}
                  </dd>
                </div>
              </dl>

              <div className="space-y-1.5">
                <h3 className="font-mono-tag text-[11px] font-medium uppercase text-ink-muted">
                  Letter Content
                </h3>
                <div className="relative overflow-hidden rounded-xl border border-line bg-white">
                  <div className="adani-spectrum-bar h-1 w-full" />
                  <div className="flex items-center justify-between border-b border-line bg-paper/70 px-4 py-2">
                    <img
                      src="/aiher-logo.jpg"
                      alt="Adani Institute of Higher Education and Research"
                      className="adani-logo-blend h-8 w-auto object-contain"
                    />
                    <span className="font-mono-tag text-[9px] uppercase text-ink-muted">
                      {selectedApp.id}
                    </span>
                  </div>
                  <div className="relative p-4">
                    <img
                      src="/aiher-logo.jpg"
                      alt=""
                      aria-hidden="true"
                      className="adani-logo-blend pointer-events-none absolute top-1/2 left-1/2 w-48 max-w-[70%] -translate-x-1/2 -translate-y-1/2 -rotate-12 opacity-[0.04] select-none"
                    />
                    <div className="relative z-10 whitespace-pre-wrap text-xs leading-relaxed text-ink-soft">
                      {selectedApp.body}
                    </div>
                  </div>
                </div>
              </div>

              {/* Status History */}
              <div className="space-y-3">
                <h3 className="font-mono-tag text-[11px] font-medium uppercase text-ink-muted">
                  Status History &amp; Remarks
                </h3>
                <div className="space-y-3 border-l-2 border-brand-200 pl-4">
                  {selectedApp.history.map((entry, idx) => (
                    <div key={`${entry.date}-${idx}`} className="relative space-y-1">
                      <span className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-600" />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={entry.status} />
                        <span className="text-[11px] text-ink-muted">{entry.date}</span>
                      </div>
                      <div className="text-xs font-semibold text-ink">{entry.actor}</div>
                      <p className="text-xs text-ink-soft">{entry.remark}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Clarification Reply */}
              {selectedApp.status === 'Awaiting Clarification' && (
                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <div className="text-xs font-semibold text-amber-900">
                    Respond to Clarification Request (Demo)
                  </div>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Add the requested details or dates..."
                    className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-ink focus:border-brand-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendReply}
                    className="btn-pill-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Clarification
                  </button>
                </div>
              )}
            </div>

            {selectedApp.status === 'Draft' && (
              <div className="flex items-center justify-between gap-2 border-t border-line bg-paper px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteDraft(selectedApp.id);
                    onSelectApp(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Draft
                </button>
                <button
                  type="button"
                  onClick={() => onEditDraft(selectedApp)}
                  className="btn-pill-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  Edit &amp; Submit Draft
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
