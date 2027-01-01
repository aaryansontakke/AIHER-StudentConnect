import { useEffect, useState } from 'react';
import {
  DEFAULT_PORTAL_CONFIG,
  DEFAULT_SETTINGS,
  DEMO_STUDENT_PROFILE,
  INITIAL_APPLICATIONS,
  INITIAL_GRIEVANCES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PUBLICATIONS,
  formatTimestampNow,
  formatTodayISO,
  generateTrackingId,
} from '../data/mockData';
import type {
  ApplicationRecord,
  ApplicationStatus,
  GrievanceItem,
  LetterCategoryId,
  NotificationItem,
  PortalDynamicConfig,
  PortalSettings,
  PublicationItem,
  StudentProfile,
} from '../types';

const STORAGE_KEY = 'aiher_studentconnect_draft_v1';

interface PersistedState {
  profile: StudentProfile;
  applications: ApplicationRecord[];
  notifications: NotificationItem[];
  publications: PublicationItem[];
  grievances: GrievanceItem[];
  settings: PortalSettings;
  portalConfig: PortalDynamicConfig;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        profile: parsed.profile ?? DEMO_STUDENT_PROFILE,
        applications: parsed.applications ?? INITIAL_APPLICATIONS,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        publications: parsed.publications ?? INITIAL_PUBLICATIONS,
        grievances: parsed.grievances ?? INITIAL_GRIEVANCES,
        settings: parsed.settings ?? DEFAULT_SETTINGS,
        portalConfig: parsed.portalConfig ?? DEFAULT_PORTAL_CONFIG,
      };
    }
  } catch {
    // ignore invalid local storage
  }
  return {
    profile: DEMO_STUDENT_PROFILE,
    applications: INITIAL_APPLICATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    publications: INITIAL_PUBLICATIONS,
    grievances: INITIAL_GRIEVANCES,
    settings: DEFAULT_SETTINGS,
    portalConfig: DEFAULT_PORTAL_CONFIG,
  };
}

export interface UpsertApplicationInput {
  existingId?: string;
  category: LetterCategoryId;
  subType: string;
  subject: string;
  reason: string;
  body: string;
  recipient: string;
  attachmentName?: string;
  mode: 'draft' | 'submit';
}

export function usePortalStore() {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const upsertApplication = (input: UpsertApplicationInput): ApplicationRecord => {
    const today = formatTodayISO();
    const stamp = formatTimestampNow();
    const isSubmit = input.mode === 'submit';

    const existing = input.existingId
      ? state.applications.find((a) => a.id === input.existingId)
      : undefined;

    const newId =
      isSubmit && existing?.status === 'Draft'
        ? generateTrackingId('APP')
        : existing
        ? existing.id
        : generateTrackingId(isSubmit ? 'APP' : 'DRAFT');

    const record: ApplicationRecord = {
      id: newId,
      category: input.category,
      subType: input.subType,
      subject: input.subject.trim() || 'Untitled Application',
      reason: input.reason.trim(),
      body: input.body.trim(),
      recipient: input.recipient,
      attachmentName: input.attachmentName || undefined,
      submittedDate: isSubmit ? today : '—',
      lastUpdated: today,
      status: isSubmit ? 'Submitted' : 'Draft',
      isExampleRecord: false,
      history: existing
        ? [
            ...existing.history,
            {
              status: isSubmit ? 'Submitted' : 'Draft',
              date: stamp,
              actor: `${state.profile.name} (Student Demo)`,
              remark: isSubmit
                ? 'Manually reviewed and submitted by student (local demo record).'
                : 'Draft updated and saved locally.',
            },
          ]
        : [
            {
              status: isSubmit ? 'Submitted' : 'Draft',
              date: stamp,
              actor: `${state.profile.name} (Student Demo)`,
              remark: isSubmit
                ? 'Submitted via AIHER StudentConnect (local demo record).'
                : 'Saved locally as editable draft. Not submitted.',
            },
          ],
    };

    setState((prev) => {
      const filtered = prev.applications.filter((a) => a.id !== input.existingId);
      const nextNotifs = isSubmit
        ? [
            {
              id: `notif-${Date.now()}`,
              title: `Submitted: ${record.id}`,
              message: `"${record.subject}" was recorded in your local application list.`,
              category: 'Application' as const,
              timestamp: 'Just now',
              read: false,
              linkedAppId: record.id,
            },
            ...prev.notifications,
          ]
        : prev.notifications;
      return {
        ...prev,
        applications: [record, ...filtered],
        notifications: nextNotifs,
      };
    });

    return record;
  };

  const deleteDraft = (id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => !(a.id === id && a.status === 'Draft')),
    }));
  };

  const addClarificationReply = (id: string, message: string) => {
    const today = formatTodayISO();
    const stamp = formatTimestampNow();
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'Under Review',
              lastUpdated: today,
              history: [
                ...a.history,
                {
                  status: 'Under Review',
                  date: stamp,
                  actor: `${prev.profile.name} (Student Demo)`,
                  remark: `Student clarification: ${message}`,
                },
              ],
            }
          : a
      ),
    }));
  };

  const addPublication = (pub: Omit<PublicationItem, 'id' | 'submittedDate'>) => {
    const record: PublicationItem = {
      ...pub,
      id: generateTrackingId('PUB'),
      submittedDate: pub.status === 'Draft' ? '—' : formatTodayISO(),
    };
    setState((prev) => ({
      ...prev,
      publications: [record, ...prev.publications],
    }));
    return record;
  };

  const addGrievance = (g: Omit<GrievanceItem, 'id' | 'submittedDate' | 'status' | 'lastRemark'>) => {
    const record: GrievanceItem = {
      ...g,
      id: generateTrackingId('GRV'),
      submittedDate: formatTodayISO(),
      status: 'Submitted',
      lastRemark: 'Logged locally in demo environment. Pending official routing.',
    };
    setState((prev) => ({
      ...prev,
      grievances: [record, ...prev.grievances],
    }));
    return record;
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateProfile = (patch: Partial<Omit<StudentProfile, 'isDemoData'>>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch, isDemoData: true },
    }));
  };

  const updateSettings = (patch: Partial<PortalSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const updateApplicationStatus = (
    id: string,
    status: ApplicationStatus,
    remark: string
  ) => {
    const today = formatTodayISO();
    const stamp = formatTimestampNow();
    setState((prev) => {
      const target = prev.applications.find((a) => a.id === id);
      const nextApps = prev.applications.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              lastUpdated: today,
              history: [
                ...a.history,
                {
                  status,
                  date: stamp,
                  actor: 'Admin / Faculty (Demo)',
                  remark: remark.trim() || `Status updated to ${status} by Admin.`,
                },
              ],
            }
          : a
      );
      const nextNotifs = target
        ? [
            {
              id: `notif-${Date.now()}`,
              title: `${status}: ${target.id}`,
              message:
                remark.trim() ||
                `"${target.subject}" was marked as ${status} by Admin / Faculty.`,
              category: 'Application' as const,
              timestamp: 'Just now',
              read: false,
              linkedAppId: target.id,
            },
            ...prev.notifications,
          ]
        : prev.notifications;
      return {
        ...prev,
        applications: nextApps,
        notifications: nextNotifs,
      };
    });
  };

  const updatePublicationStatus = (
    id: string,
    status: PublicationItem['status']
  ) => {
    setState((prev) => ({
      ...prev,
      publications: prev.publications.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              submittedDate: p.submittedDate === '—' ? formatTodayISO() : p.submittedDate,
            }
          : p
      ),
    }));
  };

  const updateGrievanceStatus = (
    id: string,
    status: GrievanceItem['status'],
    remark: string
  ) => {
    setState((prev) => ({
      ...prev,
      grievances: prev.grievances.map((g) =>
        g.id === id
          ? {
              ...g,
              status,
              lastRemark: remark.trim() || `Status updated to ${status} by Admin.`,
            }
          : g
      ),
    }));
  };

  const addAnnouncement = (
    title: string,
    message: string,
    category: NotificationItem['category'] = 'Announcement',
    isOnAir = true
  ) => {
    const item: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: title.trim(),
      message: message.trim(),
      category,
      timestamp: 'Just now',
      read: false,
      fromAdmin: true,
      isOnAir,
    };
    setState((prev) => ({
      ...prev,
      notifications: [item, ...prev.notifications],
    }));
    return item;
  };

  const dismissOnAirNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, isOnAir: false } : n
      ),
    }));
  };

  const updatePortalConfig = (next: PortalDynamicConfig) => {
    setState((prev) => ({
      ...prev,
      portalConfig: next,
    }));
  };

  const resetPortalConfig = () => {
    setState((prev) => ({
      ...prev,
      portalConfig: DEFAULT_PORTAL_CONFIG,
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      profile: DEMO_STUDENT_PROFILE,
      applications: INITIAL_APPLICATIONS,
      notifications: INITIAL_NOTIFICATIONS,
      publications: INITIAL_PUBLICATIONS,
      grievances: INITIAL_GRIEVANCES,
      settings: DEFAULT_SETTINGS,
      portalConfig: DEFAULT_PORTAL_CONFIG,
    });
  };

  return {
    ...state,
    upsertApplication,
    deleteDraft,
    addClarificationReply,
    addPublication,
    addGrievance,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile,
    updateSettings,
    updateApplicationStatus,
    updatePublicationStatus,
    updateGrievanceStatus,
    addAnnouncement,
    dismissOnAirNotification,
    updatePortalConfig,
    resetPortalConfig,
    resetDemoData,
  };
}
