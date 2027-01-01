import { ArrowRight, CalendarClock, FileText, ShieldCheck } from 'lucide-react';
import type { ApplicationRecord, LetterCategoryId } from '../types';
import { DemoNotice, PageHeader, StatusBadge } from '../components/ui';

export function DocumentRequestsPage({
  applications,
  onStartRequest,
  onInspectApplication,
}: {
  applications: ApplicationRecord[];
  onStartRequest: (category: LetterCategoryId) => void;
  onInspectApplication: (app: ApplicationRecord) => void;
}) {
  const docs = applications.filter((a) => a.category === 'document');
  const catalog = [
    {
      title: 'Bonafide Certificate',
      note: 'Enrollment confirmation for internships, scholarships, or bank use.',
      eta: 'Timeline pending confirmation',
    },
    {
      title: 'Letter of Recommendation (LOR)',
      note: 'Formal request addressed to a faculty mentor or advisor.',
      eta: 'Faculty-dependent (example)',
    },
    {
      title: 'Academic Transcript / Marksheet Copy',
      note: 'Placeholder entry for official transcript inquiries.',
      eta: 'Timeline pending confirmation',
    },
    {
      title: 'No-Dues / Migration Inquiry',
      note: 'General administrative document guidance request.',
      eta: 'Timeline pending confirmation',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        tag="ADMINISTRATIVE DOCUMENTS"
        title="Document Requests"
        description="Browse common student document types and launch a prefilled request directly in the Letter & Application Centre."
        actions={
          <button
            type="button"
            onClick={() => onStartRequest('document')}
            className="btn-pill-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Request Document
            <ArrowRight className="h-4 w-4" />
          </button>
        }
      />

      <DemoNotice message="Document fees, processing timelines, and pickup/delivery modes are examples pending university confirmation." />

      <div className="grid gap-4 sm:grid-cols-2">
        {catalog.map((item) => (
          <div key={item.title} className="surface-card surface-card-hover flex flex-col justify-between p-5">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-700">
                <FileText className="h-4 w-4" />
              </div>
              <h3 className="font-display mt-3 text-base font-bold text-ink">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">{item.note}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
              <span className="font-mono-tag text-[10px] uppercase text-ink-muted">{item.eta}</span>
              <button
                type="button"
                onClick={() => onStartRequest('document')}
                className="text-xs font-semibold text-brand-700 hover:text-brand-900"
              >
                Start request →
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="surface-card overflow-hidden">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-ink">
            Your Document Requests ({docs.length})
          </h2>
        </div>
        <div className="divide-y divide-line">
          {docs.length === 0 ? (
            <p className="p-6 text-center text-xs text-ink-muted">No document requests yet.</p>
          ) : (
            docs.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onInspectApplication(app)}
                className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-brand-50/40"
              >
                <div className="min-w-0">
                  <div className="font-mono-tag text-[10px] text-brand-700">{app.id}</div>
                  <div className="truncate text-sm font-semibold text-ink">{app.subject}</div>
                  <div className="text-xs text-ink-muted">Updated {app.lastUpdated}</div>
                </div>
                <StatusBadge status={app.status} />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function LeavePermissionPage({
  applications,
  onStartRequest,
  onInspectApplication,
}: {
  applications: ApplicationRecord[];
  onStartRequest: (category: LetterCategoryId) => void;
  onInspectApplication: (app: ApplicationRecord) => void;
}) {
  const items = applications.filter((a) => a.category === 'leave' || a.category === 'permission');

  return (
    <div className="space-y-6">
      <PageHeader
        tag="LEAVE & PERMISSIONS"
        title="Leave & Permission"
        description="Submit medical/event leave applications or request laboratory, fieldwork, and campus permissions through the Letter & Application Centre."
      />

      <DemoNotice message="Attendance thresholds, leave caps, and authorized approvers are configurable placeholders pending university confirmation." />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="corner-frame">
          <div className="surface-card space-y-3 p-5 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink bg-brand-600 text-white">
              <CalendarClock className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-ink">Apply for Leave</h2>
            <p className="text-xs leading-relaxed text-ink-soft">
              Medical leave, personal emergency leave, or on-duty leave for conferences and
              academic competitions. Attach proof before submitting.
            </p>
            <button
              type="button"
              onClick={() => onStartRequest('leave')}
              className="btn-pill-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              Open Leave Form
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="surface-card space-y-3 p-5 sm:p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">Apply for Permission</h2>
          <p className="text-xs leading-relaxed text-ink-soft">
            Request extended lab hours, equipment access, industrial visits, or student event
            permissions with a live formal letter preview.
          </p>
          <button
            type="button"
            onClick={() => onStartRequest('permission')}
            className="btn-pill-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            Open Permission Form
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-ink">
            Active Leave &amp; Permission Records ({items.length})
          </h2>
        </div>
        <div className="divide-y divide-line">
          {items.length === 0 ? (
            <p className="p-6 text-center text-xs text-ink-muted">No leave or permission items yet.</p>
          ) : (
            items.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onInspectApplication(app)}
                className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-brand-50/40"
              >
                <div className="min-w-0">
                  <div className="font-mono-tag text-[10px] text-brand-700">{app.id}</div>
                  <div className="truncate text-sm font-semibold text-ink">{app.subject}</div>
                  <div className="text-xs text-ink-muted">
                    To: {app.recipient} · Updated {app.lastUpdated}
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
