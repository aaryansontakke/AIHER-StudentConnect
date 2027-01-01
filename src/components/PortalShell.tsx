import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import {
  Bell,
  BookOpen,
  CalendarClock,
  ChevronDown,
  FilePlus2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LineChart,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { NavRoute, NotificationItem, StudentProfile } from '../types';
import { InteractiveGridBackdrop } from './InteractiveGridBackdrop';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: ComponentType<{ className?: string }>;
  featured?: boolean;
  group: 'main' | 'services' | 'account';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  {
    id: 'letters',
    label: 'Letter & Application Centre',
    icon: FilePlus2,
    featured: true,
    group: 'main',
  },
  { id: 'applications', label: 'My Applications', icon: FolderKanban, group: 'main' },
  { id: 'notifications', label: 'Notifications', icon: Bell, group: 'main' },
  { id: 'publications', label: 'Publication Management', icon: BookOpen, group: 'services' },
  { id: 'documents', label: 'Document Requests', icon: FileText, group: 'services' },
  { id: 'leave', label: 'Leave & Permission', icon: CalendarClock, group: 'services' },
  {
    id: 'grievances',
    label: 'Grievance & Query Centre',
    icon: MessageSquareWarning,
    group: 'services',
  },
  { id: 'performance', label: 'Academic Performance', icon: LineChart, group: 'services' },
  { id: 'profile', label: 'My Profile', icon: User, group: 'account' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'account' },
];

function BrandLogo({ variant = 'sidebar' }: { variant?: 'sidebar' | 'compact' }) {
  const [imgError, setImgError] = useState(false);

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2">
        {!imgError ? (
          <div className="flex items-center gap-1.5">
            <div className="adani-emblem-spin-slow adani-logo-blend relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
              <img
                src="/aiher-logo.jpg"
                alt=""
                aria-hidden="true"
                onError={() => setImgError(true)}
                className="pointer-events-none absolute top-1/2 left-[-15.5%] h-[126%] w-auto max-w-none -translate-y-1/2 select-none"
              />
            </div>
            <div className="adani-logo-blend relative h-9 w-[74px] shrink-0 overflow-hidden">
              <img
                src="/aiher-logo.jpg"
                alt="Adani Institute of Higher Education and Research"
                className="pointer-events-none absolute top-1/2 left-[-46px] h-[44px] w-auto max-w-none -translate-y-1/2 select-none"
              />
            </div>
          </div>
        ) : (
          <div className="flex h-9 items-center rounded-md border border-dashed border-brand-400 bg-brand-50 px-2.5 text-[11px] font-semibold text-brand-800">
            AIHER Logo
          </div>
        )}
        <div className="hidden min-w-0 flex-col sm:flex">
          <span className="font-display truncate text-sm font-bold tracking-tight text-ink">
            StudentConnect
          </span>
          <span className="font-mono-tag truncate text-[10px] text-ink-muted">
            DEMO · V0.1
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-1 pt-1 pb-2">
      {!imgError ? (
        <div className="flex items-center justify-center gap-2.5">
          <div className="adani-emblem-spin-slow adani-logo-blend relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full">
            <img
              src="/aiher-logo.jpg"
              alt=""
              aria-hidden="true"
              onError={() => setImgError(true)}
              className="pointer-events-none absolute top-1/2 left-[-15.5%] h-[126%] w-auto max-w-none -translate-y-1/2 select-none"
            />
          </div>
          <div className="adani-logo-blend relative h-[74px] w-[132px] shrink-0 overflow-hidden">
            <img
              src="/aiher-logo.jpg"
              alt="Adani Institute of Higher Education and Research"
              className="pointer-events-none absolute top-1/2 left-[-86px] h-[84px] w-auto max-w-none -translate-y-1/2 select-none"
            />
          </div>
        </div>
      ) : (
        <div className="flex h-12 items-center justify-center rounded-lg border border-dashed border-brand-400 bg-brand-50 px-3 text-xs font-semibold text-brand-800">
          AIHER Logo Placeholder
        </div>
      )}
      <div className="mt-2.5 flex items-center justify-between border-b border-line pb-2.5">
        <span className="font-display text-xs font-bold tracking-tight text-ink">
          StudentConnect
        </span>
        <span className="font-mono-tag rounded bg-brand-50 px-1.5 py-0.5 text-[9px] font-medium text-brand-700">
          DEMO V0.1
        </span>
      </div>
    </div>
  );
}

export function PortalShell({
  activeRoute,
  onNavigate,
  profile,
  photoURL,
  unreadCount,
  pendingCount,
  onLogout,
  userRole,
  idleSecondsLeft,
  onAirNotice,
  onDismissOnAir,
  adminUnreadCount = 0,
  children,
}: {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  profile: StudentProfile;
  photoURL?: string;
  unreadCount: number;
  pendingCount: number;
  onLogout?: () => void;
  userRole?: 'student' | 'admin';
  idleSecondsLeft?: number;
  onAirNotice?: NotificationItem | null;
  onDismissOnAir?: (id: string) => void;
  adminUnreadCount?: number;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [accountMenuOpen]);

  const handleNav = (route: NavRoute) => {
    onNavigate(route);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderGroup = (group: NavItem['group'], heading: string) => {
    const isAdmin = userRole === 'admin';
    if (isAdmin && group === 'services') return null;

    const visibleItems = isAdmin
      ? NAV_ITEMS.filter((item) => item.group === group && item.id === 'settings')
      : NAV_ITEMS.filter((item) => item.group === group);

    if (!isAdmin && visibleItems.length === 0) return null;
    if (isAdmin && group === 'account' && visibleItems.length === 0) return null;

    return (
      <div className="space-y-1">
        <div className="font-mono-tag px-3 pb-1 text-[10px] font-medium uppercase text-ink-muted">
          {isAdmin && group === 'main' ? 'Administration' : heading}
        </div>
        {group === 'main' && isAdmin && (
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors ${
              activeRoute === 'admin'
                ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_2px_0_#16141f]'
                : 'border border-brand-300 bg-brand-50 text-brand-900 hover:bg-brand-100'
            }`}
          >
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                activeRoute === 'admin' ? 'text-white' : 'text-brand-600'
              }`}
            />
            <span className="flex-1 truncate">Admin Console</span>
          </button>
        )}
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                active
                  ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_2px_0_#16141f]'
                  : item.featured
                  ? 'border border-brand-200 bg-brand-50 text-brand-800 hover:border-brand-400 hover:bg-brand-100'
                  : 'border border-transparent text-ink-soft hover:bg-white hover:text-ink'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-white' : item.featured ? 'text-brand-600' : 'text-ink-muted group-hover:text-brand-600'
                }`}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? 'bg-white text-brand-700' : 'bg-brand-600 text-white'
                  }`}
                >
                  {unreadCount}
                </span>
              )}
              {item.id === 'applications' && pendingCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? 'bg-white/20 text-white' : 'bg-zinc-200 text-ink'
                  }`}
                >
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const sidebarBody = (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-3 py-4">
      <div className="px-1">
        <BrandLogo />
      </div>

      <div className="space-y-5 flex-1">
        {renderGroup('main', 'Core Workspace')}
        {renderGroup('services', 'Student Services')}
        {renderGroup('account', 'Account')}
      </div>

      <div className="rounded-xl border border-line bg-paper p-3 text-xs">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <span className="h-2 w-2 rounded-full bg-brand-500" />
          {userRole === 'admin' ? 'Admin Preview Mode' : 'Local Draft Mode'}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
          Demo data only. Submissions save in your browser and never send to a real university server.
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-clip">
      {/* Interactive CloudBlitz-style purple grid highlight on mouse move */}
      <InteractiveGridBackdrop />

      {/* Subtle fixed Adani AIHER brand watermark centered in viewport */}
      <div className="adani-bg-watermark" aria-hidden="true">
        <img
          src="/aiher-logo.jpg"
          alt=""
          className="adani-logo-blend fixed top-1/2 left-1/2 w-[520px] max-w-[82vw] -translate-x-1/2 -translate-y-1/2 opacity-[0.095] sm:w-[680px] lg:left-[calc(50%+132px)] lg:w-[760px]"
        />
      </div>

      {/* Adani brand spectrum accent line */}
      <div className="adani-spectrum-bar relative z-20 h-[3px] w-full" />

      {/* CloudBlitz-style top announcement bar */}
      <div className="relative z-20 bg-ink text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 text-center text-[11px] sm:text-xs">
          <span className="inline-flex h-2 w-2 rounded-full bg-brand-400" />
          <span className="font-medium">
            {userRole === 'admin'
              ? 'AIHER Admin Console · Review & Analytics'
              : 'AIHER StudentConnect · First Functional Draft'}
          </span>
          <span className="hidden text-zinc-400 sm:inline">•</span>
          <span className="text-zinc-300">
            Example data only — university categories, rules &amp; workflows pending confirmation
          </span>
          {userRole !== 'admin' && (
            <button
              type="button"
              onClick={() => handleNav('letters')}
              className="ml-1 font-semibold text-brand-300 underline decoration-brand-400 underline-offset-2 hover:text-white"
            >
              Write a letter →
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-[264px] shrink-0 border-r border-line bg-white/85 backdrop-blur-md lg:block">
          <div className="sticky top-0 h-[calc(100vh-39px)]">{sidebarBody}</div>
        </aside>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-[280px] max-w-[85vw] border-r border-line bg-white shadow-2xl">
              <div className="flex items-center justify-end border-b border-line px-3 py-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-ink"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="h-[calc(100vh-52px)]">{sidebarBody}</div>
            </div>
          </div>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Sticky Navigation Bar */}
          <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink hover:bg-brand-50 lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="lg:hidden">
                  <BrandLogo variant="compact" />
                </div>
                <div className="hidden items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-ink-soft lg:flex">
                  {userRole === 'admin' ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 text-brand-700" />
                      <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                        ADMIN / FACULTY PORTAL
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                        {profile.enrollmentNo}
                      </span>
                      <span className="text-line-strong">|</span>
                      <span className="truncate">{profile.semester}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {typeof idleSecondsLeft === 'number' && idleSecondsLeft <= 20 && (
                  <span
                    className="font-mono-tag inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800"
                    title="Move mouse or press a key to stay signed in"
                  >
                    Auto-logout {idleSecondsLeft}s
                  </span>
                )}

                {userRole !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleNav('notifications')}
                    className="relative inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-2.5 text-ink-soft hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                    aria-label="View notifications"
                  >
                    <Bell className="h-4 w-4" />
                    {adminUnreadCount > 0 && (
                      <span className="font-mono-tag hidden rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white sm:inline">
                        ADMIN · {adminUnreadCount}
                      </span>
                    )}
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
                    )}
                  </button>
                )}

                {/* Account Avatar Circle + Dropdown Arrow (Name hidden in navbar) */}
                <div ref={accountMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    className="flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-2 pl-1 text-left transition hover:border-brand-300"
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    title={userRole === 'admin' ? 'Admin / Faculty' : profile.name}
                  >
                    {photoURL ? (
                      <img
                        src={photoURL}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                        {userRole === 'admin'
                          ? 'AD'
                          : profile.name
                              .split(' ')
                              .map((p) => p[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ${
                        accountMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {accountMenuOpen && (
                    <div
                      className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-white py-1.5 shadow-[0_8px_24px_-8px_rgba(22,20,31,0.28),0_3px_0_#16141f]"
                      role="menu"
                    >
                      {userRole !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            handleNav('profile');
                          }}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold text-ink transition hover:bg-brand-50 hover:text-brand-700"
                          role="menuitem"
                        >
                          <User className="h-3.5 w-3.5 text-brand-600" />
                          My Profile
                        </button>
                      )}

                      {onLogout && (
                        <>
                          {userRole !== 'admin' && <div className="my-1 border-t border-line" />}
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              onLogout();
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                            role="menuitem"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Log Out
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </main>

          {/* On-Air Admin Notification Popup */}
          {onAirNotice && userRole !== 'admin' && (
            <div
              className="helpdesk-window-open fixed top-20 right-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border-[1.5px] border-ink bg-white shadow-[0_14px_34px_-10px_rgba(22,20,31,0.35),0_4px_0_#16141f] sm:right-6 print:hidden"
              role="alertdialog"
              aria-label="Live Admin Announcement"
            >
              <div className="adani-spectrum-bar h-1 w-full" />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                      ON AIR · ADMIN
                    </span>
                    <span className="font-mono-tag text-[10px] text-ink-muted">
                      {onAirNotice.category}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDismissOnAir?.(onAirNotice.id)}
                    className="rounded-lg p-1 text-ink-muted hover:bg-brand-50 hover:text-ink"
                    aria-label="Dismiss announcement"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-ink bg-brand-600 text-white">
                    <Megaphone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-ink">
                      {onAirNotice.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      {onAirNotice.message}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-line pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onDismissOnAir?.(onAirNotice.id);
                      handleNav('notifications');
                    }}
                    className="btn-pill-secondary px-3 py-1 text-[11px] font-semibold"
                  >
                    View All Notices
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissOnAir?.(onAirNotice.id)}
                    className="btn-pill-primary px-3.5 py-1 text-[11px] font-semibold"
                  >
                    Got it
                  </button>
                </div>
              </div>
            </div>
          )}

          <footer className="border-t border-line/80 bg-white/60 px-4 py-3 backdrop-blur-xs sm:px-6 lg:pr-32">
            <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
              <div className="flex items-center gap-2.5">
                <img
                  src="/aiher-logo.jpg"
                  alt="AIHER"
                  className="adani-logo-blend h-5 w-auto object-contain opacity-80"
                />
                <span className="h-3.5 w-px bg-line-strong" />
                <span className="font-medium text-ink-soft">AIHER StudentConnect</span>
              </div>
              <span>Local demo prototype · Official workflows pending confirmation</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
