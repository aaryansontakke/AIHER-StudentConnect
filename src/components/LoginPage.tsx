import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';
import { MonoTag } from './ui';
import { InteractiveGridBackdrop } from './InteractiveGridBackdrop';

export type UserRole = 'student' | 'admin';

export interface AuthSession {
  uid?: string;
  role: UserRole;
  identifier: string;
  displayName?: string;
  photoURL?: string;
  signedInAt: string;
  isNewUser?: boolean;
}

export function LoginPage({
  defaultEmail,
  onLogin,
}: {
  defaultEmail: string;
  onLogin: (session: AuthSession, firebaseUser?: FirebaseUser) => Promise<void> | void;
}) {
  const [role, setRole] = useState<UserRole>('student');
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState(isFirebaseConfigured ? '' : defaultEmail);
  const [password, setPassword] = useState(isFirebaseConfigured ? '' : 'demo1234');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const switchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setError('');
    if (!isFirebaseConfigured) {
      if (nextRole === 'student') {
        setIdentifier(defaultEmail);
        setPassword('demo1234');
      } else {
        setIdentifier('admin@aiher.edu.in');
        setPassword('admin1234');
      }
    }
  };

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your university email.');
      return;
    }
    if (!password.trim() || (isSignUp && password.length < 6)) {
      setError(
        isSignUp
          ? 'Password must be at least 6 characters.'
          : 'Please enter your password.'
      );
      return;
    }
    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }
    setError('');

    if (!isFirebaseConfigured || !auth) {
      await onLogin({
        role,
        identifier: identifier.trim(),
        signedInAt: new Date().toISOString(),
      });
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          identifier.trim(),
          password
        );
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await onLogin(
          {
            uid: cred.user.uid,
            role: 'student',
            identifier: cred.user.email || identifier.trim(),
            displayName: fullName.trim() || cred.user.displayName || undefined,
            signedInAt: new Date().toISOString(),
            isNewUser: true,
          },
          cred.user
        );
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          identifier.trim(),
          password
        );
        await onLogin(
          {
            uid: cred.user.uid,
            role,
            identifier: cred.user.email || identifier.trim(),
            displayName: cred.user.displayName || undefined,
            signedInAt: new Date().toISOString(),
          },
          cred.user
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    if (!isFirebaseConfigured || !auth) {
      await onLogin({
        role,
        identifier: role === 'student' ? defaultEmail : 'admin@aiher.edu.in',
        signedInAt: new Date().toISOString(),
      });
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await onLogin(
        {
          uid: cred.user.uid,
          role,
          identifier: cred.user.email || '',
          displayName: cred.user.displayName || undefined,
          signedInAt: new Date().toISOString(),
        },
        cred.user
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-5">
      {/* Interactive CloudBlitz-style purple grid highlight on mouse move */}
      <InteractiveGridBackdrop />

      {/* Top Adani spectrum accent line */}
      <div className="adani-spectrum-bar fixed top-0 right-0 left-0 z-30 h-[3px]" />

      {/* Centered ambient Adani AIHER background watermark */}
      <div className="adani-bg-watermark" aria-hidden="true">
        <img
          src="/aiher-logo.jpg"
          alt=""
          className="adani-logo-blend fixed top-1/2 left-1/2 w-[560px] max-w-[85vw] -translate-x-1/2 -translate-y-1/2 opacity-[0.06] sm:w-[760px]"
        />
      </div>

      <div className="relative w-full max-w-[960px]">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Branding Column */}
          <div className="hidden space-y-5 lg:col-span-6 lg:block">
            {/* Big transparent Adani AIHER lockup with slowly spinning circular emblem */}
            <div className="flex items-center gap-3">
              <div className="adani-emblem-spin-slow adani-logo-blend relative h-[104px] w-[104px] shrink-0 overflow-hidden rounded-full">
                <img
                  src="/aiher-logo.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-[-15.5%] h-[126%] w-auto max-w-none -translate-y-1/2 select-none"
                />
              </div>
              <div className="adani-logo-blend relative h-[112px] w-[166px] shrink-0 overflow-hidden">
                <img
                  src="/aiher-logo.jpg"
                  alt="Adani Institute of Higher Education and Research"
                  className="pointer-events-none absolute top-1/2 left-[-130px] h-[128px] w-auto max-w-none -translate-y-1/2 select-none"
                />
              </div>
            </div>
            <MonoTag>AIHER STUDENTCONNECT · PORTAL</MonoTag>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink">
              ONE CALM DESK FOR{' '}
              <span className="text-brand-600">EVERY CAMPUS</span> REQUEST.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-ink-soft">
              Prepare official letters, fill printable R&amp;D publication forms, calculate
              SGPA/CGPA, track attendance, and monitor application approvals in one place.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="surface-card p-3.5">
                <div className="font-display text-sm font-bold text-ink">Students</div>
                <p className="mt-1 text-ink-muted">
                  Letters, A4 publication forms, calculators &amp; status tracking.
                </p>
              </div>
              <div className="surface-card p-3.5">
                <div className="font-display text-sm font-bold text-ink">Admin / Faculty</div>
                <p className="mt-1 text-ink-muted">
                  Analytics, review queues, On-Air notices &amp; dynamic form templates.
                </p>
              </div>
            </div>
          </div>

          {/* Right Login Card */}
          <div className="mx-auto w-full max-w-md lg:col-span-6">
            <div className="corner-frame">
              <div className="surface-card overflow-hidden">
                <div className="adani-spectrum-bar h-1.5 w-full" />

                <div className="space-y-3.5 p-5 sm:p-6">
                  {/* Mobile Logo */}
                  <div className="flex flex-col items-center text-center lg:hidden">
                    <img
                      src="/aiher-logo.jpg"
                      alt="Adani Institute of Higher Education and Research"
                      className="adani-logo-blend h-11 w-auto object-contain"
                    />
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-bold text-ink">
                      {isSignUp ? 'Create Account' : 'Sign in'}
                    </h2>
                    <p className="text-xs text-ink-muted">
                      {isSignUp
                        ? 'Register a new student account with your email & password.'
                        : 'Access your AIHER StudentConnect workspace.'}
                    </p>
                  </div>

                  {/* Primary Auth Mode Tabs: Sign In vs Create Account */}
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(false);
                        setError('');
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        !isSignUp
                          ? 'border border-ink bg-white text-ink shadow-[0_2px_0_#16141f]'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(true);
                        setRole('student');
                        setError('');
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        isSignUp
                          ? 'border border-ink bg-white text-ink shadow-[0_2px_0_#16141f]'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Role Switcher (Sign In only) */}
                  {!isSignUp && (
                    <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper/60 p-1">
                      <button
                        type="button"
                        onClick={() => switchRole('student')}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-semibold transition ${
                          role === 'student'
                            ? 'bg-brand-600 text-white'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        <GraduationCap className="h-3.5 w-3.5" />
                        Student
                      </button>
                      <button
                        type="button"
                        onClick={() => switchRole('admin')}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-semibold transition ${
                          role === 'admin'
                            ? 'bg-brand-600 text-white'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Admin / Faculty
                      </button>
                    </div>
                  )}

                  {/* Login / Sign Up Form */}
                  <form onSubmit={handleEmailAuth} className="space-y-3">
                    {isSignUp && (
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Full Name</span>
                        <div className="relative">
                          <UserIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Aarav Patel"
                            className="w-full rounded-xl border border-line-strong bg-white py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                          />
                        </div>
                      </label>
                    )}

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-ink">
                        {role === 'student'
                          ? 'University Email'
                          : 'Official Admin Email'}
                      </span>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                        <input
                          type="email"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder={
                            role === 'student'
                              ? 'student@aiher.edu.in'
                              : 'admin@aiher.edu.in'
                          }
                          className="w-full rounded-xl border border-line-strong bg-white py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                        />
                      </div>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-ink">Password</span>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={
                            isSignUp ? 'Minimum 6 characters' : 'Enter your password'
                          }
                          className="w-full rounded-xl border border-line-strong bg-white py-2 pr-9 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:text-ink"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </label>

                    {isSignUp && (
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">
                          Confirm Password
                        </span>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            className="w-full rounded-xl border border-line-strong bg-white py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                          />
                        </div>
                      </label>
                    )}

                    <div className="flex items-center justify-between text-xs">
                      <label className="flex cursor-pointer items-center gap-2 text-ink-soft">
                        <input
                          type="checkbox"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                          className="h-3.5 w-3.5 rounded border-line-strong text-brand-600 focus:ring-brand-500"
                        />
                        Remember me
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setError(
                            'Use Google Sign-In or contact IT Cell to reset your password.'
                          )
                        }
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>

                    {error && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-pill-primary flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold disabled:opacity-60"
                    >
                      {loading
                        ? 'Signing in...'
                        : isSignUp
                        ? 'Create Student Account'
                        : `Sign in as ${role === 'student' ? 'Student' : 'Admin'}`}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>

                  {/* Divider */}
                  <div className="relative flex items-center">
                    <div className="flex-1 border-t border-line" />
                    <span className="font-mono-tag px-2.5 text-[9.5px] uppercase text-ink-muted">
                      Or continue with
                    </span>
                    <div className="flex-1 border-t border-line" />
                  </div>

                  {/* Google & University SSO row */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleGoogleSignIn}
                      className="flex items-center justify-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-paper disabled:opacity-60"
                    >
                      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      Google
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleGoogleSignIn}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs font-semibold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100 disabled:opacity-60"
                    >
                      <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                      @aiher.edu.in SSO
                    </button>
                  </div>

                  <p className="text-center text-[10.5px] text-ink-muted">
                    {isFirebaseConfigured
                      ? 'Secured with Firebase Auth · Welcome email sent on first login'
                      : 'Demo mode · Add Firebase keys in .env to enable live auth'}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-center text-[11px] text-ink-muted">
              Adani Institute of Higher Education and Research · StudentConnect V0.1
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
