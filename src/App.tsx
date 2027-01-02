import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './lib/firebase';
import { buildWelcomeEmailHtml, sendPortalEmail } from './lib/emailTemplates';
import { NAV_ITEMS, PortalShell } from './components/PortalShell';
import { LogoTransitionLoader } from './components/LogoTransitionLoader';
import { HelpdeskWidget } from './components/HelpdeskWidget';
import { LoginPage, type AuthSession } from './components/LoginPage';
import { ToastBanner } from './components/ui';
import { usePortalStore, type UpsertApplicationInput } from './hooks/usePortalStore';
import { DashboardPage } from './pages/DashboardPage';
import { LettersCentrePage } from './pages/LettersCentrePage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { PublicationsPage } from './pages/PublicationsPage';
import { DocumentRequestsPage, LeavePermissionPage } from './pages/ServiceQuickPages';
import { GrievancesPage } from './pages/GrievancesPage';
import { PerformancePage } from './pages/PerformancePage';
import { HelpdeskPage } from './pages/HelpdeskPage';
import { NotificationsPage, ProfilePage, SettingsPage } from './pages/AccountPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import type { ApplicationRecord, LetterCategoryId, NavRoute } from './types';

const IDLE_TIMEOUT_SECONDS = 120;

export default function App() {
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [letterCategory, setLetterCategory] = useState<LetterCategoryId>('academic');
  const [editingDraft, setEditingDraft] = useState<ApplicationRecord | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [helpdeskOpen, setHelpdeskOpen] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(() => {
    if (isFirebaseConfigured) return null;
    try {
      const saved = window.localStorage.getItem('aiher-demo-session');
      return saved ? (JSON.parse(saved) as AuthSession) : null;
    } catch {
      return null;
    }
  });
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const store = usePortalStore(session?.uid, session?.role);
  const [idleSecondsLeft, setIdleSecondsLeft] = useState<number>(IDLE_TIMEOUT_SECONDS);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState<string>('Dashboard');
  const transitionTimerRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  // Sync Firebase Auth session across reloads
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setAuthReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setSession(null);
        setAuthReady(true);
        return;
      }
      try {
        const tokenResult = await user.getIdTokenResult();
        const profileRef = doc(db!, 'profiles', user.uid);
        const profileSnap = await getDoc(profileRef);

        if (!profileSnap.exists()) {
          const displayName =
            user.displayName || user.email?.split('@')[0] || 'AIHER Student';
          await setDoc(profileRef, {
            role: 'student',
            name: displayName,
            email: user.email || '',
            department: 'Faculty of Engineering and Technology',
            semester: 'Current Semester',
            phone: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const profileData = profileSnap.exists()
          ? (profileSnap.data() as { role?: 'student' | 'admin' })
          : null;
        const resolvedRole: 'student' | 'admin' =
          tokenResult.claims.admin === true || profileData?.role === 'admin'
            ? 'admin'
            : 'student';

        setSession((prev) => ({
          uid: user.uid,
          role: prev?.uid === user.uid ? prev.role : resolvedRole,
          identifier: user.email || '',
          displayName: user.displayName || undefined,
          photoURL: user.photoURL || undefined,
          signedInAt: prev?.signedInAt ?? new Date().toISOString(),
        }));
        if (resolvedRole === 'admin') {
          setRoute((r) => (r === 'dashboard' ? 'admin' : r));
        }
      } catch {
        setSession({
          uid: user.uid,
          role: 'student',
          identifier: user.email || '',
          displayName: user.displayName || undefined,
          photoURL: user.photoURL || undefined,
          signedInAt: new Date().toISOString(),
        });
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  const handleLogin = async (
    nextSession: AuthSession,
    firebaseUser?: FirebaseUser
  ) => {
    let resolvedRole = nextSession.role;

    if (isFirebaseConfigured && firebaseUser && db) {
      const profileRef = doc(db, 'profiles', firebaseUser.uid);
      const snap = await getDoc(profileRef);
      const tokenResult = await firebaseUser.getIdTokenResult();

      if (!snap.exists()) {
        const displayName =
          nextSession.displayName ||
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'AIHER Student';
        await setDoc(profileRef, {
          role: 'student',
          name: displayName,
          email: firebaseUser.email || nextSession.identifier,
          department: 'Faculty of Engineering and Technology',
          semester: 'Current Semester',
          phone: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (firebaseUser.email) {
          void sendPortalEmail({
            to: firebaseUser.email,
            subject: 'Welcome to AIHER StudentConnect!',
            html: buildWelcomeEmailHtml({
              name: displayName,
              email: firebaseUser.email,
              portalUrl: window.location.origin,
            }),
          });
        }
        resolvedRole = 'student';
      } else {
        const data = snap.data() as { role?: 'student' | 'admin' };
        const isTrueAdmin =
          tokenResult.claims.admin === true || data.role === 'admin';
        resolvedRole =
          nextSession.role === 'admin' && isTrueAdmin ? 'admin' : isTrueAdmin ? 'admin' : 'student';
      }
    }

    const finalSession: AuthSession = {
      ...nextSession,
      role: resolvedRole,
      photoURL: firebaseUser?.photoURL || nextSession.photoURL,
    };
    setSession(finalSession);
    if (!isFirebaseConfigured) {
      try {
        window.localStorage.setItem(
          'aiher-demo-session',
          JSON.stringify(finalSession)
        );
      } catch {
        // ignore storage errors
      }
    }
    const targetRoute: NavRoute = resolvedRole === 'admin' ? 'admin' : 'dashboard';
    setRoute(targetRoute);
    setTransitionLabel(resolvedRole === 'admin' ? 'Admin Console' : 'Dashboard');
    setIsTransitioning(true);
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 520);
    showToast(
      resolvedRole === 'admin'
        ? 'Signed in to Admin Console.'
        : 'Welcome to AIHER StudentConnect!'
    );
  };

  const handleLogout = (reason?: string) => {
    setHelpdeskOpen(false);
    setSession(null);
    setIdleSecondsLeft(IDLE_TIMEOUT_SECONDS);
    if (isFirebaseConfigured && auth) {
      void signOut(auth);
    }
    try {
      window.localStorage.removeItem('aiher-demo-session');
    } catch {
      // ignore storage errors
    }
    if (reason) {
      showToast(reason);
    }
  };

  // 120-second inactivity auto-logout timer
  useEffect(() => {
    if (!session) return;

    lastActivityRef.current = Date.now();
    setIdleSecondsLeft(IDLE_TIMEOUT_SECONDS);

    const recordActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];

    events.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      const remaining = Math.max(0, IDLE_TIMEOUT_SECONDS - elapsedSec);
      setIdleSecondsLeft(remaining);

      if (remaining === 0) {
        window.clearInterval(interval);
        handleLogout('Signed out after 120 seconds of inactivity.');
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
    };
  }, [session]);

  const navigateWithLoader = (nextRoute: NavRoute) => {
    if (nextRoute === route) return;
    const targetLabel =
      NAV_ITEMS.find((item) => item.id === nextRoute)?.label ?? 'Portal';
    setTransitionLabel(targetLabel);
    setIsTransitioning(true);

    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    window.setTimeout(() => {
      setRoute(nextRoute);
    }, 120);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 460);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const unreadCount = store.notifications.filter((n) => !n.read).length;
  const adminUnreadCount = store.notifications.filter((n) => !n.read && n.fromAdmin).length;
  const onAirNotice =
    store.notifications.find((n) => !n.read && n.fromAdmin && n.isOnAir) ?? null;
  const pendingCount = store.applications.filter((a) =>
    ['Submitted', 'Under Review', 'Awaiting Clarification'].includes(a.status)
  ).length;

  const selectedApp = selectedAppId
    ? store.applications.find((a) => a.id === selectedAppId) ?? null
    : null;

  const openLetterCategory = (cat: LetterCategoryId) => {
    setEditingDraft(null);
    setLetterCategory(cat);
    navigateWithLoader('letters');
  };

  const inspectApplication = (app: ApplicationRecord) => {
    setSelectedAppId(app.id);
    navigateWithLoader('applications');
  };

  const handleSaveOrSubmit = (input: UpsertApplicationInput) => {
    const saved = store.upsertApplication(input);
    if (input.mode === 'draft') {
      setEditingDraft(saved);
      showToast(`Draft saved locally (${saved.id}).`);
    } else {
      setSelectedAppId(saved.id);
      navigateWithLoader('applications');
      showToast(`Application submitted with tracking ID ${saved.id}.`);
    }
    return saved;
  };

  const handleEditDraft = (draft: ApplicationRecord) => {
    setSelectedAppId(null);
    setEditingDraft(draft);
    setLetterCategory(draft.category);
    navigateWithLoader('letters');
  };

  const handleOpenLinkedApp = (appId: string) => {
    const found = store.applications.find((a) => a.id === appId);
    if (found) inspectApplication(found);
  };

  if (!authReady) {
    return <LogoTransitionLoader active label="AIHER StudentConnect" />;
  }

  if (!session) {
    return (
      <>
        <LoginPage defaultEmail={store.profile.email} onLogin={handleLogin} />
        <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <>
      <LogoTransitionLoader active={isTransitioning} label={transitionLabel} />

      <PortalShell
        activeRoute={route}
        onNavigate={navigateWithLoader}
        profile={store.profile}
        photoURL={session.photoURL}
        unreadCount={unreadCount}
        pendingCount={pendingCount}
        onLogout={() => handleLogout('You have been logged out.')}
        userRole={session.role}
        idleSecondsLeft={idleSecondsLeft}
        onAirNotice={onAirNotice}
        topBanner={store.portalConfig.topBanner}
        onDismissOnAir={store.dismissOnAirNotification}
        adminUnreadCount={adminUnreadCount}
      >
        <div key={route} className="page-enter">
        {route === 'admin' && session.role === 'admin' && (
          <AdminDashboardPage
            profile={store.profile}
            applications={store.applications}
            publications={store.publications}
            grievances={store.grievances}
            notifications={store.notifications}
            portalConfig={store.portalConfig}
            onUpdateApplicationStatus={(id, status, remark) => {
              store.updateApplicationStatus(id, status, remark);
              showToast(`Application ${id} marked as ${status}.`);
            }}
            onUpdatePublicationStatus={(id, status) => {
              store.updatePublicationStatus(id, status);
              showToast(`Publication ${id} marked as ${status}.`);
            }}
            onUpdateGrievanceStatus={(id, status, remark) => {
              store.updateGrievanceStatus(id, status, remark);
              showToast(`Grievance ${id} updated to ${status}.`);
            }}
            onAddAnnouncement={(title, message, category, isOnAir) => {
              store.addAnnouncement(title, message, category, isOnAir);
              showToast('Notification sent to Student Portal.');
            }}
            onUpdateAnnouncement={(id, patch) => {
              store.updateAnnouncement(id, patch);
              showToast('Notification updated.');
            }}
            onDeleteAnnouncement={(id) => {
              store.deleteAnnouncement(id);
              showToast('Notification deleted.');
            }}
            onUpdatePortalConfig={store.updatePortalConfig}
            onResetPortalConfig={() => {
              store.resetPortalConfig();
              showToast('Portal buttons & form templates reset to defaults.');
            }}
          />
        )}

        {route === 'dashboard' && (
          <DashboardPage
            profile={store.profile}
            photoURL={session.photoURL}
            applications={store.applications}
            notifications={store.notifications}
            quickActionsConfig={store.portalConfig.quickActions}
            onNavigate={navigateWithLoader}
            onOpenLetterCategory={openLetterCategory}
            onInspectApplication={inspectApplication}
            onOpenHelpdesk={() => setHelpdeskOpen(true)}
          />
        )}

        {route === 'letters' && (
          <LettersCentrePage
            profile={store.profile}
            settings={store.settings}
            initialCategory={letterCategory}
            editingDraft={editingDraft}
            onClearEditingDraft={() => setEditingDraft(null)}
            onSaveOrSubmit={handleSaveOrSubmit}
          />
        )}

        {route === 'applications' && (
          <ApplicationsPage
            applications={store.applications}
            settings={store.settings}
            selectedApp={selectedApp}
            onSelectApp={(app) => setSelectedAppId(app?.id ?? null)}
            onEditDraft={handleEditDraft}
            onDeleteDraft={(id) => {
              store.deleteDraft(id);
              showToast('Draft removed from local storage.');
            }}
            onReplyClarification={(id, msg) => {
              store.addClarificationReply(id, msg);
              showToast('Clarification recorded (demo workflow).');
            }}
            onWriteNew={() => openLetterCategory('academic')}
          />
        )}

        {route === 'publications' && (
          <PublicationsPage
            profile={store.profile}
            publications={store.publications}
            portalConfig={store.portalConfig}
            onAddPublication={(pub) => {
              const created = store.addPublication(pub);
              showToast(`Publication entry logged (${created.id}).`);
              return created;
            }}
          />
        )}

        {route === 'documents' && (
          <DocumentRequestsPage
            applications={store.applications}
            onStartRequest={openLetterCategory}
            onInspectApplication={inspectApplication}
          />
        )}

        {route === 'leave' && (
          <LeavePermissionPage
            applications={store.applications}
            onStartRequest={openLetterCategory}
            onInspectApplication={inspectApplication}
          />
        )}

        {route === 'grievances' && (
          <GrievancesPage
            grievances={store.grievances}
            onAddGrievance={(g) => {
              const created = store.addGrievance(g);
              showToast(`Query logged locally (${created.id}).`);
              return created;
            }}
          />
        )}

        {route === 'performance' && <PerformancePage />}

        {route === 'helpdesk' && (
          <HelpdeskPage onOpenLetterCategory={openLetterCategory} />
        )}

        {route === 'notifications' && (
          <NotificationsPage
            notifications={store.notifications}
            onMarkRead={store.markNotificationRead}
            onMarkAllRead={() => {
              store.markAllNotificationsRead();
              showToast('All notifications marked as read.');
            }}
            onOpenLinkedApp={handleOpenLinkedApp}
          />
        )}

        {route === 'profile' && (
          <ProfilePage
            profile={store.profile}
            photoURL={session.photoURL}
            onSaveProfile={(patch) => {
              store.updateProfile(patch);
              showToast('Demo profile updated. New letters will prefill these details.');
            }}
          />
        )}

        {route === 'settings' && (
          <SettingsPage
            settings={store.settings}
            onUpdateSettings={store.updateSettings}
            onResetDemoData={() => {
              store.resetDemoData();
              setEditingDraft(null);
              setSelectedAppId(null);
              showToast('Local demo data reset to defaults.');
            }}
          />
        )}
        </div>
      </PortalShell>

      {session.role !== 'admin' && (
        <HelpdeskWidget
          open={helpdeskOpen}
          onToggle={() => setHelpdeskOpen((v) => !v)}
          onClose={() => setHelpdeskOpen(false)}
          onOpenLetterCategory={openLetterCategory}
        />
      )}

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
