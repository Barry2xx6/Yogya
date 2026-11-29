import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { BrandLogo } from '../components/BrandLogo';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, googleSignIn } = useApp();
  const { lang, t } = useI18n();
  const isEnglish = lang === 'en';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedDev, setCopiedDev] = useState(false);
  const [copiedPre, setCopiedPre] = useState(false);

  const devDomain = typeof window !== 'undefined' ? window.location.hostname : 'ais-dev-ad242ijltgbjeeiw6ax7xk-731174024583.asia-east1.run.app';
  const preDomain = devDomain.includes('ais-dev-') 
    ? devDomain.replace('ais-dev-', 'ais-pre-') 
    : 'ais-pre-ad242ijltgbjeeiw6ax7xk-731174024583.asia-east1.run.app';

  const isDomainError = !!error && (
    error.toLowerCase().includes('authorized') || 
    error.toLowerCase().includes('domain') ||
    error.includes('auth/unauthorized-domain') ||
    error.includes('अधिकृत') ||
    error.includes('অনুমোদিত')
  );

  const handleCopy = async (domainText: string, type: 'dev' | 'pre') => {
    try {
      await navigator.clipboard.writeText(domainText);
      if (type === 'dev') {
        setCopiedDev(true);
        setTimeout(() => setCopiedDev(false), 2500);
      } else {
        setCopiedPre(true);
        setTimeout(() => setCopiedPre(false), 2500);
      }
    } catch (err) {
      console.error('Failed to copy domain', err);
    }
  };

  // Return destination after login
  const returnTo = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError(t('val.email_required'));
      return;
    }
    if (!password) {
      setError(t('val.password_required'));
      return;
    }

    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);

    if (res.success) {
      if (res.user && !res.user.profileComplete) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(returnTo, { replace: true });
      }
    } else {
      setError(res.error || t('err.login_failed'));
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    const res = await googleSignIn();
    setGoogleLoading(false);

    if (res.redirecting) {
      return;
    }

    if (res.success) {
      if (res.user && !res.user.profileComplete) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(returnTo, { replace: true });
      }
    } else {
      setError(res.error || t('err.google_failed'));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-background">
      
      <div className="w-full max-w-md space-y-6 min-w-0">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <BrandLogo
              sizeClass="w-11 h-11"
              radiusClass="rounded-2xl"
              className="group-hover:scale-105 transition-transform"
            />
            <span className="text-2xl font-black tracking-tight text-text">
              Yogya
            </span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-text tracking-tight">
            {t('auth.login_title')}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted">
            {t('auth.login_sub')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-5">
          
          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-border-strong bg-surface hover:bg-surface-subtle font-semibold text-xs sm:text-sm text-text flex items-center justify-center gap-3 transition-colors shadow-card cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
            <span>{googleLoading ? t('auth.connecting_google') : t('auth.continue_google')}</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-text-muted">
            <span className="flex-1 h-px bg-border" />
            <span className={`font-semibold ${isEnglish ? 'uppercase tracking-wider' : ''}`}>
              {t('auth.or_with_email')}
            </span>
            <span className="flex-1 h-px bg-border" />
          </div>

          {/* Real Firebase Error Message */}
          {error && (
            <div
              role="alert"
              className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-3 animate-fade-in shadow-card ${
                isDomainError
                  ? 'bg-warning-soft border-warning-border text-warning-text'
                  : 'bg-danger-soft border-danger-border text-danger-text'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="font-bold text-sm">
                    {isDomainError ? t('auth.domain_needed') : t('auth.signin_notice')}
                  </p>
                  <span className="leading-relaxed block">
                    {error}
                  </span>
                </div>
              </div>

              {isDomainError && (
                <div className="pt-2 border-t border-warning-border space-y-3 text-xs">
                  <p className="text-text-muted font-medium">
                    {t('auth.domain_help')}
                  </p>

                  <div className="space-y-2">
                    {/* Dev Domain */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-xl bg-surface border border-border">
                      <div className="flex items-center gap-1.5 overflow-hidden font-mono text-[11px] text-text">
                        <span className="text-text-muted select-none text-[10px] font-bold px-1 py-0.5 rounded bg-surface-subtle border border-border">Dev</span>
                        <span className="truncate font-semibold text-primary-text select-all">
                          {devDomain}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(devDomain, 'dev')}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-subtle hover:bg-border text-text font-semibold text-xs transition-colors shrink-0 border border-border-strong cursor-pointer"
                      >
                        {copiedDev ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-success-text" />
                            <span className="text-success-text">{t('btn.copied')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t('btn.copy')}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Pre / Shared Domain */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-xl bg-surface border border-border">
                      <div className="flex items-center gap-1.5 overflow-hidden font-mono text-[11px] text-text">
                        <span className="text-text-muted select-none text-[10px] font-bold px-1 py-0.5 rounded bg-surface-subtle border border-border">Preview</span>
                        <span className="truncate font-semibold text-primary-text select-all">
                          {preDomain}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(preDomain, 'pre')}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-subtle hover:bg-border text-text font-semibold text-xs transition-colors shrink-0 border border-border-strong cursor-pointer"
                      >
                        {copiedPre ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-success-text" />
                            <span className="text-success-text">{t('btn.copied')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t('btn.copy')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                    <a
                      href="https://console.firebase.google.com/project/yogya-7e838/authentication/settings"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-action hover:bg-action-hover text-action-fg font-semibold text-xs transition-colors shadow-card text-center"
                    >
                      <span>{t('auth.open_firebase_console')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="text-[11px] text-text-muted space-y-1 bg-surface p-2.5 rounded-xl border border-warning-border">
                    <p className="font-semibold text-warning-text">
                      {t('auth.quickest_way')}
                    </p>
                    <p>
                      {t('auth.email_pw_works')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-text-muted flex items-center justify-between">
                <span>{t('auth.email_label')}</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                <span className="text-text-muted">{t('auth.password_label')}</span>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary-text underline hover:opacity-80"
                >
                  {t('auth.forgot_password')}
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl font-bold text-sm bg-action hover:bg-action-hover text-action-fg shadow-card transition-colors flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? t('auth.signing_in') : t('auth.sign_in_btn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>

        {/* Sign Up Link */}
        <div className="text-center text-xs sm:text-sm text-text-muted">
          <span>{t('auth.new_to_yogya')} </span>
          <Link to="/signup" className="font-bold text-primary-text underline hover:opacity-80">
            {t('auth.create_account_link')}
          </Link>
        </div>

      </div>

    </div>
  );
};

