import { useState } from 'react';
import { Bell, CheckCheck, RotateCcw, Save } from 'lucide-react';
import type { NotificationItem, PortalSettings, StudentProfile } from '../types';
import { DemoNotice, PageHeader } from '../components/ui';

export function NotificationsPage({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenLinkedApp,
}: {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenLinkedApp: (appId: string) => void;
}) {
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        tag="ALERTS & UPDATES"
        title="Notifications"
        description="Status updates, reminders, and first-draft portal notices."
        actions={
          unread > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="btn-pill-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read ({unread})
            </button>
          )
        }
      />

      <div className="surface-card divide-y divide-line overflow-hidden">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between ${
              n.read ? 'bg-white' : 'bg-brand-50/40'
            }`}
          >
            <div className="flex gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                  n.read
                    ? 'border-line bg-paper text-ink-muted'
                    : 'border-brand-300 bg-brand-600 text-white'
                }`}
              >
                <Bell className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{n.title}</span>
                  {n.fromAdmin && (
                    <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white">
                      ADMIN NOTICE
                    </span>
                  )}
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-ink-soft">
                    {n.category}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-soft">{n.message}</p>
                <span className="font-mono-tag block text-[10px] text-ink-muted">
                  {n.timestamp}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {n.linkedAppId && (
                <button
                  type="button"
                  onClick={() => {
                    onMarkRead(n.id);
                    onOpenLinkedApp(n.linkedAppId!);
                  }}
                  className="rounded-full border border-brand-300 bg-white px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                >
                  Open {n.linkedAppId.slice(-4)}
                </button>
              )}
              {!n.read && (
                <button
                  type="button"
                  onClick={() => onMarkRead(n.id)}
                  className="text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfilePage({
  profile,
  photoURL,
  onSaveProfile,
}: {
  profile: StudentProfile;
  photoURL?: string;
  onSaveProfile: (patch: Partial<Omit<StudentProfile, 'isDemoData'>>) => void;
}) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [department, setDepartment] = useState(profile.department);
  const [semester, setSemester] = useState(profile.semester);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ name, email, phone, department, semester });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        tag="STUDENT PROFILE · DEMO"
        title="My Profile"
        description="Updates saved here automatically prefill your Letter & Application Centre drafts in this browser."
      />
      <DemoNotice message={profile.advisorNote} />

      <form onSubmit={handleSubmit} className="surface-card max-w-3xl space-y-5 p-6">
        <div className="flex items-center gap-4 border-b border-line pb-5">
          {photoURL ? (
            <img
              src={photoURL}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-2xl border-[1.5px] border-ink object-cover shadow-[0_3px_0_#16141f]"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-brand-600 font-display text-xl font-bold text-white shadow-[0_3px_0_#16141f]">
              {name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}
          <div>
            <div className="font-display text-lg font-bold text-ink">{profile.name}</div>
            <div className="font-mono-tag text-xs text-brand-700">{profile.enrollmentNo}</div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Full Name (Demo)</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Enrollment Number</span>
            <input
              type="text"
              value={profile.enrollmentNo}
              disabled
              className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink-muted"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Email (Demo)</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Phone (Demo)</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Department (Placeholder)</span>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Semester (Demo)</span>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </label>
        </div>

        <button
          type="submit"
          className="btn-pill-primary inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold"
        >
          <Save className="h-4 w-4" />
          Save Demo Profile
        </button>
      </form>
    </div>
  );
}

export function SettingsPage({
  settings,
  onUpdateSettings,
  onResetDemoData,
}: {
  settings: PortalSettings;
  onUpdateSettings: (patch: Partial<PortalSettings>) => void;
  onResetDemoData: () => void;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        tag="PREFERENCES"
        title="Settings"
        description="Configure your local prototype preferences, default AI draft tone, or reset browser demo data."
      />

      <div className="surface-card max-w-3xl divide-y divide-line overflow-hidden">
        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-semibold text-ink">Email Notifications (Preview)</div>
            <div className="text-xs text-ink-muted">Mock toggle for future university email alerts.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.emailNotifications}
            onChange={(e) => onUpdateSettings({ emailNotifications: e.target.checked })}
            className="h-4 w-4 accent-[#6633a8]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-semibold text-ink">Compact Application Table</div>
            <div className="text-xs text-ink-muted">Reduce row padding inside My Applications.</div>
          </div>
          <input
            type="checkbox"
            checked={settings.compactTable}
            onChange={(e) => onUpdateSettings({ compactTable: e.target.checked })}
            className="h-4 w-4 accent-[#6633a8]"
          />
        </label>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-ink">Default AI Draft Tone</div>
            <div className="text-xs text-ink-muted">Used when clicking Generate AI Draft Text.</div>
          </div>
          <select
            value={settings.defaultDraftTone}
            onChange={(e) =>
              onUpdateSettings({
                defaultDraftTone: e.target.value as PortalSettings['defaultDraftTone'],
              })
            }
            className="rounded-xl border border-line-strong bg-white px-3 py-2 text-xs font-semibold text-ink focus:border-brand-600 focus:outline-none"
          >
            <option>Formal</option>
            <option>Concise</option>
            <option>Detailed</option>
          </select>
        </div>

        <div className="flex flex-col gap-3 bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-ink">Reset Local Demo Data</div>
            <div className="text-xs text-ink-muted">
              Clears drafts and restores the original sample records.
            </div>
          </div>
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-pill-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
