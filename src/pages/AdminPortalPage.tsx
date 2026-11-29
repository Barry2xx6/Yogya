import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../services/firebase';
import {
  MAX_ADMINS,
  AdminSlotsStatus,
  adminSignIn,
  formatLockCountdown,
  getAdminLockoutState,
  getAdminSlotsStatus,
  registerAdminFirstThreeWins,
  verifyActiveAdminSession
} from '../services/adminService';
import { useNoIndexMeta } from '../components/AdminRouteGuard';

export const AdminPortalPage: React.FC = () => {
  useNoIndexMeta();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'login' | 'signup'>('login');

  // Admin Slots State
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsStatus, setSlotsStatus] = useState<AdminSlotsStatus>({
    totalSeats: MAX_ADMINS,
    occupiedCount: 0,
    remainingSeats: MAX_ADMINS,
    isClosed: false,
    occupiedSlots: []
  });

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(() => {
    return searchParams.get('reason') === 'idle'
      ? 'Signed out automatically after 30 minutes of inactivity.'
      : null;
  });
  const [lockRemainingMs, setLockRemainingMs] = useState<number>(() => getAdminLockoutState().remainingMs);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetSending, setResetSending] = useState(false);

  // Signup State
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);

  const refreshSlotsStatus = async () => {
    try {
      const status = await getAdminSlotsStatus();
      setSlotsStatus(status);
      if (status.isClosed) {
        setTab('login');
      }
    } catch (err) {
      console.error('Failed to read admin slots:', err);
    } finally {
      setSlotsLoading(false);
    }
  };

  // Redirect if already authenticated as Admin, and read the 3 seat slots on page load
  useEffect(() => {
    verifyActiveAdminSession().then((res) => {
      if (res.isAdmin) {
        navigate('/admin', { replace: true });
      }
    });
    refreshSlotsStatus();
  }, [navigate]);

  // Live lockout countdown ticker
  useEffect(() => {
    if (lockRemainingMs <= 0) return;
    const timer = window.setInterval(() => {
      const next = getAdminLockoutState();
      setLockRemainingMs(next.remainingMs);
      if (!next.isLocked) {
        setLoginError(null);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockRemainingMs]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockRemainingMs > 0) return;

    setLoginError(null);
    setResetNotice(null);
    setLoginLoading(true);
    const res = await adminSignIn(loginEmail, loginPassword);
    setLoginLoading(false);

    if (res.success) {
      navigate('/admin', { replace: true });
    } else {
      setLoginError(res.error || 'Access denied');
      if (res.lockedRemainingMs) {
        setLockRemainingMs(res.lockedRemainingMs);
      }
    }
  };

  const handleStaffPasswordReset = async () => {
    const trimmed = loginEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setLoginError('Enter your staff email above first to request a password reset link.');
      return;
    }
    setResetSending(true);
    setLoginError(null);
    try {
      await sendPasswordResetEmail(auth, trimmed);
    } catch {
      // Never leak account existence
    } finally {
      setResetSending(false);
      setResetNotice('If a staff account exists for that email, a password reset link has been sent.');
    }
  };

  const handleStartSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    if (fullName.trim().length < 2) {
      setSignupError('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail.trim())) {
      setSignupError('Valid email address is required.');
      return;
    }
    if (signupPassword.length < 8 || !/(?=.*[a-zA-Z])(?=.*\d)/.test(signupPassword)) {
      setSignupError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setSignupError('Passwords do not match.');
      return;
    }

    setSignupLoading(true);
    const res = await registerAdminFirstThreeWins({
      fullName: fullName.trim(),
      email: signupEmail.trim().toLowerCase(),
      password: signupPassword
    });
    setSignupLoading(false);

    if (!res.success) {
      await refreshSlotsStatus();
      if (res.registrationClosed) {
        setSlotsStatus({
          totalSeats: MAX_ADMINS,
          occupiedCount: MAX_ADMINS,
          remainingSeats: 0,
          isClosed: true,
          occupiedSlots: ['slot1', 'slot2', 'slot3']
        });
        setTab('login');
        setLoginError('Staff registration is closed');
      } else {
        setSignupError(res.error || 'Unable to register staff account.');
      }
      return;
    }

    navigate('/admin', { replace: true });
  };

  const showSignupTab = !slotsLoading && !slotsStatus.isClosed;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Yogya</span>
          </Link>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {slotsLoading
              ? 'Checking seats...'
              : slotsStatus.isClosed
              ? 'Staff registration is closed'
              : `${slotsStatus.remainingSeats} of ${MAX_ADMINS} seats left`}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Yogya Staff Console
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Restricted administrative authentication
              </p>
            </div>
          </div>

          {!slotsLoading && slotsStatus.isClosed && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="font-semibold">Staff registration is closed</span>
            </div>
          )}

          {/* Segmented Tab Switcher (hides Staff Signup once all 3 seats exist) */}
          {showSignupTab ? (
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setSignupError(null);
                }}
                className={`py-2 rounded-lg transition-colors cursor-pointer ${
                  tab === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Staff Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setLoginError(null);
                }}
                className={`py-2 rounded-lg transition-colors cursor-pointer ${
                  tab === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Staff Signup
              </button>
            </div>
          ) : (
            <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
              <div className="py-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-center shadow-2xs">
                Staff Login
              </div>
            </div>
          )}

          {tab === 'login' || !showSignupTab ? (
            <form onSubmit={handleLogin} className="space-y-4">
              {lockRemainingMs > 0 && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-bold">Login Locked (15-Minute Cooldown)</p>
                    <p className="font-mono tabular-nums mt-0.5">
                      Try again in {formatLockCountdown(lockRemainingMs)}
                    </p>
                  </div>
                </div>
              )}

              {loginError && lockRemainingMs <= 0 && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {resetNotice && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{resetNotice}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Staff Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    disabled={lockRemainingMs > 0}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="staff@yogya.org"
                    autoComplete="email"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:outline-hidden disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleStaffPasswordReset}
                    disabled={resetSending || lockRemainingMs > 0}
                    className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {resetSending ? 'Sending...' : 'Forgot password?'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    disabled={lockRemainingMs > 0}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full min-h-[42px] pl-10 pr-10 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:outline-hidden disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading || lockRemainingMs > 0}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {loginLoading ? 'Verifying Credentials...' : 'Sign In to Admin'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStartSignup} className="space-y-3.5">
              <div className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 flex items-center justify-between">
                <span>First-3-Wins Staff Registration</span>
                <span className="font-mono">{slotsStatus.remainingSeats} of {MAX_ADMINS} seats left</span>
              </div>

              {signupError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{signupError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Admin Name"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="staff@yogya.org"
                    autoComplete="email"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password (8+ chars, letter &amp; number)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full min-h-[42px] pl-10 pr-10 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={signupLoading}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60 mt-1"
              >
                {signupLoading ? 'Claiming Staff Seat...' : 'Create Staff Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
