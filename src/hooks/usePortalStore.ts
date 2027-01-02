import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import {
  buildApplicationStatusEmailHtml,
  sendPortalEmail,
} from '../lib/emailTemplates';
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
  attachmentUrl?: string;
  mode: 'draft' | 'submit';
}

export function usePortalStore(
  sessionUid?: string,
  sessionRole?: 'student' | 'admin'
) {
  const [state, setState] = useState<PersistedState>(loadState);
  const liveFirestore = Boolean(isFirebaseConfigured && db && sessionUid);

  // Persist local demo state when not in live Firestore mode
  useEffect(() => {
    if (liveFirestore) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, liveFirestore]);

  // Real-time Firestore listeners when signed in with Firebase
  useEffect(() => {
    if (!liveFirestore || !db || !sessionUid) return;

    const unsubs: (() => void)[] = [];
    const isAdmin = sessionRole === 'admin';

    // 1. Profile
    unsubs.push(
      onSnapshot(doc(db, 'profiles', sessionUid), (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<StudentProfile>;
          setState((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              ...data,
              uid: sessionUid,
              isDemoData: false,
            },
          }));
        }
      })
    );

    // 2. Applications
    const appsQ = isAdmin
      ? query(collection(db, 'applications'))
      : query(
          collection(db, 'applications'),
          where('studentId', '==', sessionUid)
        );
    unsubs.push(
      onSnapshot(appsQ, (snap) => {
        const list = snap.docs.map((d) => d.data() as ApplicationRecord);
        list.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
        setState((prev) => ({ ...prev, applications: list }));
      })
    );

    // 3. Publications
    const pubsQ = isAdmin
      ? query(collection(db, 'publications'))
      : query(
          collection(db, 'publications'),
          where('studentId', '==', sessionUid)
        );
    unsubs.push(
      onSnapshot(pubsQ, (snap) => {
        const list = snap.docs.map((d) => d.data() as PublicationItem);
        setState((prev) => ({ ...prev, publications: list }));
      })
    );

    // 4. Grievances
    const grvQ = isAdmin
      ? query(collection(db, 'grievances'))
      : query(
          collection(db, 'grievances'),
          where('studentId', '==', sessionUid)
        );
    unsubs.push(
      onSnapshot(grvQ, (snap) => {
        const list = snap.docs.map((d) => d.data() as GrievanceItem);
        setState((prev) => ({ ...prev, grievances: list }));
      })
    );

    // 5. Notifications
    const notifQ = isAdmin
      ? query(collection(db, 'notifications'))
      : query(
          collection(db, 'notifications'),
          where('targetUserId', 'in', [sessionUid, 'all'])
        );
    unsubs.push(
      onSnapshot(notifQ, (snap) => {
        const list = snap.docs.map((d) => d.data() as NotificationItem);
        setState((prev) => ({ ...prev, notifications: list }));
      })
    );

    // 6. Dynamic Portal Config (buttons & A4 form templates)
    unsubs.push(
      onSnapshot(doc(db, 'portal_config', 'main'), (snap) => {
        if (snap.exists()) {
          const cfg = snap.data() as PortalDynamicConfig;
          setState((prev) => ({ ...prev, portalConfig: cfg }));
        }
      })
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [liveFirestore, sessionUid, sessionRole]);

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
      studentId: sessionUid ?? existing?.studentId,
      studentName: state.profile.name,
      studentEmail: state.profile.email,
      category: input.category,
      subType: input.subType,
      subject: input.subject.trim() || 'Untitled Application',
      reason: input.reason.trim(),
      body: input.body.trim(),
      recipient: input.recipient,
      attachmentName: input.attachmentName || undefined,
      attachmentUrl: input.attachmentUrl || undefined,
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
              actor: state.profile.name,
              remark: isSubmit
                ? 'Manually reviewed and submitted by student.'
                : 'Draft updated and saved.',
            },
          ]
        : [
            {
              status: isSubmit ? 'Submitted' : 'Draft',
              date: stamp,
              actor: state.profile.name,
              remark: isSubmit
                ? 'Submitted via AIHER StudentConnect.'
                : 'Saved as editable draft.',
            },
          ],
    };

    if (liveFirestore && db && sessionUid) {
      if (existing && existing.id !== newId) {
        void deleteDoc(doc(db, 'applications', existing.id));
      }
      const firestoreApp: Record<string, unknown> = {
        id: record.id,
        studentId: sessionUid,
        category: record.category,
        subType: record.subType,
        subject: record.subject,
        reason: record.reason,
        body: record.attachmentUrl
          ? `${record.body}\n\n[Uploaded PDF/Attachment: ${record.attachmentUrl}]`
          : record.body,
        recipient: record.recipient,
        submittedDate: record.submittedDate,
        lastUpdated: record.lastUpdated,
        status: record.status,
        history: record.history,
        isExampleRecord: false,
      };
      if (record.attachmentName) {
        firestoreApp.attachmentName = record.attachmentName;
      }
      void setDoc(doc(db, 'applications', record.id), firestoreApp);

      if (isSubmit && state.profile.email) {
        void sendPortalEmail({
          to: state.profile.email,
          subject: `[AIHER StudentConnect] Application Submitted (${record.id})`,
          html: buildApplicationStatusEmailHtml({
            studentName: state.profile.name,
            appId: record.id,
            subject: record.subject,
            status: 'Submitted',
            remark: `Your request to ${record.recipient} has been received.`,
            portalUrl: window.location.origin,
          }),
        });
      }
      return record;
    }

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
    if (liveFirestore && db) {
      void deleteDoc(doc(db, 'applications', id));
      return;
    }
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => !(a.id === id && a.status === 'Draft')),
    }));
  };

  const addClarificationReply = (id: string, message: string) => {
    const today = formatTodayISO();
    const stamp = formatTimestampNow();
    const target = state.applications.find((a) => a.id === id);
    if (liveFirestore && db && target) {
      void updateDoc(doc(db, 'applications', id), {
        status: 'Submitted',
        lastUpdated: today,
        history: [
          ...target.history,
          {
            status: 'Submitted',
            date: stamp,
            actor: state.profile.name,
            remark: `Student clarification: ${message}`,
          },
        ],
      });
      return;
    }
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
      studentId: sessionUid,
      id: generateTrackingId('PUB'),
      submittedDate: pub.status === 'Draft' ? '—' : formatTodayISO(),
    };
    if (liveFirestore && db) {
      void setDoc(doc(db, 'publications', record.id), record);
      return record;
    }
    setState((prev) => ({
      ...prev,
      publications: [record, ...prev.publications],
    }));
    return record;
  };

  const addGrievance = (
    g: Omit<GrievanceItem, 'id' | 'submittedDate' | 'status' | 'lastRemark'>
  ) => {
    const record: GrievanceItem = {
      ...g,
      studentId: sessionUid,
      id: generateTrackingId('GRV'),
      submittedDate: formatTodayISO(),
      status: 'Submitted',
      lastRemark: 'Logged for review by AIHER administration.',
    };
    if (liveFirestore && db) {
      void setDoc(doc(db, 'grievances', record.id), record);
      return record;
    }
    setState((prev) => ({
      ...prev,
      grievances: [record, ...prev.grievances],
    }));
    return record;
  };

  const markNotificationRead = (id: string) => {
    if (liveFirestore && db) {
      void updateDoc(doc(db, 'notifications', id), { read: true });
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (liveFirestore && db) {
      state.notifications
        .filter((n) => !n.read && n.targetUserId === sessionUid)
        .forEach((n) => {
          void updateDoc(doc(db!, 'notifications', n.id), { read: true });
        });
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateProfile = (patch: Partial<Omit<StudentProfile, 'isDemoData'>>) => {
    if (liveFirestore && db && sessionUid) {
      const allowedPatch: Record<string, string | ReturnType<typeof serverTimestamp>> = {
        updatedAt: serverTimestamp(),
      };
      if (typeof patch.name === 'string') allowedPatch.name = patch.name;
      if (typeof patch.phone === 'string') allowedPatch.phone = patch.phone;
      if (typeof patch.department === 'string') allowedPatch.department = patch.department;
      if (typeof patch.semester === 'string') allowedPatch.semester = patch.semester;
      if (typeof patch.email === 'string') allowedPatch.email = patch.email;
      void updateDoc(doc(db, 'profiles', sessionUid), allowedPatch);
      return;
    }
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
    const target = state.applications.find((a) => a.id === id);
    const finalRemark = remark.trim() || `Status updated to ${status} by Admin.`;

    if (liveFirestore && db && target) {
      void updateDoc(doc(db, 'applications', id), {
        status,
        lastUpdated: today,
        history: [
          ...target.history,
          {
            status,
            date: stamp,
            actor: 'Admin / Faculty',
            remark: finalRemark,
          },
        ],
      });

      if (target.studentId) {
        const notifId = `notif-${Date.now()}`;
        void setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          targetUserId: target.studentId,
          title: `${status}: ${target.id}`,
          message: finalRemark,
          category: 'Application',
          timestamp: stamp,
          read: false,
          linkedAppId: target.id,
          fromAdmin: true,
          isOnAir: false,
        });
      }

      if (target.studentEmail) {
        void sendPortalEmail({
          to: target.studentEmail,
          subject: `[AIHER StudentConnect] ${status}: ${target.subject}`,
          html: buildApplicationStatusEmailHtml({
            studentName: target.studentName || 'Student',
            appId: target.id,
            subject: target.subject,
            status,
            remark: finalRemark,
            portalUrl: window.location.origin,
          }),
        });
      }
      return;
    }

    setState((prev) => {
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
                  remark: finalRemark,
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
    if (liveFirestore && db) {
      void updateDoc(doc(db, 'publications', id), { status });
      return;
    }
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
    const finalRemark = remark.trim() || `Status updated to ${status} by Admin.`;
    if (liveFirestore && db) {
      void updateDoc(doc(db, 'grievances', id), {
        status,
        lastRemark: finalRemark,
      });
      return;
    }
    setState((prev) => ({
      ...prev,
      grievances: prev.grievances.map((g) =>
        g.id === id
          ? {
              ...g,
              status,
              lastRemark: finalRemark,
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
      targetUserId: 'all',
      title: title.trim(),
      message: message.trim(),
      category,
      timestamp: formatTimestampNow(),
      read: false,
      fromAdmin: true,
      isOnAir,
    };
    if (liveFirestore && db) {
      void setDoc(doc(db, 'notifications', item.id), item);
      return item;
    }
    setState((prev) => ({
      ...prev,
      notifications: [item, ...prev.notifications],
    }));
    return item;
  };

  const updateAnnouncement = (
    id: string,
    patch: {
      title: string;
      message: string;
      category: NotificationItem['category'];
      isOnAir: boolean;
    }
  ) => {
    if (liveFirestore && db) {
      void updateDoc(doc(db, 'notifications', id), {
        title: patch.title.trim(),
        message: patch.message.trim(),
        category: patch.category,
        isOnAir: patch.isOnAir,
      });
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id
          ? {
              ...n,
              title: patch.title.trim(),
              message: patch.message.trim(),
              category: patch.category,
              isOnAir: patch.isOnAir,
            }
          : n
      ),
    }));
  };

  const deleteAnnouncement = (id: string) => {
    if (liveFirestore && db) {
      void deleteDoc(doc(db, 'notifications', id));
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const dismissOnAirNotification = (id: string) => {
    if (liveFirestore && db) {
      const target = state.notifications.find((n) => n.id === id);
      if (target?.targetUserId === sessionUid) {
        void updateDoc(doc(db, 'notifications', id), { isOnAir: false });
      } else {
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === id ? { ...n, isOnAir: false } : n
          ),
        }));
      }
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, isOnAir: false } : n
      ),
    }));
  };

  const updatePortalConfig = (next: PortalDynamicConfig) => {
    if (liveFirestore && db) {
      void setDoc(doc(db, 'portal_config', 'main'), next);
      return;
    }
    setState((prev) => ({
      ...prev,
      portalConfig: next,
    }));
  };

  const resetPortalConfig = () => {
    if (liveFirestore && db) {
      void setDoc(doc(db, 'portal_config', 'main'), DEFAULT_PORTAL_CONFIG);
      return;
    }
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
    liveFirestore,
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
    updateAnnouncement,
    deleteAnnouncement,
    dismissOnAirNotification,
    updatePortalConfig,
    resetPortalConfig,
    resetDemoData,
  };
}
