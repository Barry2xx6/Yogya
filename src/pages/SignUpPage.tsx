import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Check, 
  AlertCircle,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatNumber } from '../services/i18n';
import { BrandLogo } from '../components/BrandLogo';
import { 
  cleanIndianPhoneNumber, 
  isValidIndianPhoneNumber, 
  isValidDOB, 
  calculateAge 
} from '../services/dataService';

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { signUp, googleSignIn } = useApp();
  const { lang, t } = useI18n();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Touched state for immediate inline error feedback
  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    phone: false,
    dob: false,
    fatherName: false,
    password: false,
    confirmPassword: false
  });

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Firebase unauthorized domain helper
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

  // Validations - show inline error once touched OR user has entered text
  // 1. Full Name: letters, spaces, dots only; min 3 characters
  const isNameValid = fullName.trim().length >= 3 && /^[a-zA-Z\s.]{3,100}$/.test(fullName.trim());
  const nameError = (touched.fullName || fullName.length > 0) && !isNameValid ? t('val.name_invalid') : '';

  // 2. Email: valid format
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const emailError = (touched.email || email.length > 0) && !isEmailValid ? t('val.email_invalid') : '';

  // 3. Phone: Indian mobile number only
  const phoneValidation = isValidIndianPhoneNumber(phone, lang);
  const phoneError = (touched.phone || phone.length > 0) && !phoneValidation.valid ? phoneValidation.error : '';

  // 4. Date of Birth: age 14 to 40, no future dates
  const dobValidation = isValidDOB(dob, lang);
  const dobError = (touched.dob || dob.length > 0) && !dobValidation.valid ? dobValidation.error : '';

  // 5. Father's Name: letters, spaces, dots only; min 3 characters
  const isFatherNameValid = fatherName.trim().length >= 3 && /^[a-zA-Z\s.]{3,100}$/.test(fatherName.trim());
  const fatherNameError = (touched.fatherName || fatherName.length > 0) && !isFatherNameValid ? t('val.father_invalid') : '';

  // 6. Password: min 8 characters, with a letter and a number
  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasLetter && hasNumber;
  const passwordError = (touched.password || password.length > 0) && !isPasswordValid ? t('val.password_weak') : '';

  // 7. Confirm password
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const confirmPasswordError = (touched.confirmPassword || confirmPassword.length > 0) && !passwordsMatch ? t('val.password_mismatch') : '';

  // Overall form validity - Submit stays disabled until ALL are valid
  const isFormValid = 
    isNameValid && 
    isEmailValid && 
    phoneValidation.valid && 
    dobValidation.valid && 
    isFatherNameValid && 
    isPasswordValid && 
    passwordsMatch && 
    consentChecked;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      dob: true,
      fatherName: true,
      password: true,
      confirmPassword: true
    });
    if (!isFormValid) return;

    setError(null);
    setLoading(true);
    try {
      const res = await signUp({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: cleanIndianPhoneNumber(phone),
        dob,
        fatherName: fatherName.trim()
      });

      if (res.success) {
        navigate('/onboarding', { replace: true });
      } else {
        setError(res.error || t('err.signup_failed'));
      }
    } catch (err: any) {
      console.error(err?.code || 'auth/signup-submit-error', err);
      setError(err?.message || t('err.signup_failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const res = await googleSignIn();
      if (res.redirecting) return;

      if (res.success) {
        if (res.user?.profileComplete) {
          navigate('/dashboard', { replace: true });
        } else {
          navigate('/onboarding', { replace: true });
        }
      } else {
        setError(res.error || t('err.google_failed'));
      }
    } catch (err: any) {
      console.error(err?.code || 'auth/google-signup-error', err);
      setError(err?.message || t('err.google_failed'));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-background">
      {/* Brand Header & Card */}
      <div className="w-full max-w-xl space-y-6 min-w-0">
        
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
            {t('auth.signup_title')}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted">
            {t('auth.signup_sub')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-5">
          
          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading || loading}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-border-strong bg-surface hover:bg-surface-subtle font-semibold text-xs sm:text-sm text-text flex items-center justify-center gap-3 transition-colors shadow-card cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
            <span>{googleLoading ? t('auth.connecting') : t('auth.signup_google')}</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-text-muted">
            <span className="flex-1 h-px bg-border" />
            <span className={`font-semibold ${lang === 'en' ? 'uppercase tracking-wider' : ''}`}>
              {t('auth.or_full_details')}
            </span>
            <span className="flex-1 h-px bg-border" />
          </div>

          {/* Form Error Banner */}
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
                    {isDomainError ? t('auth.domain_needed') : t('auth.reg_notice')}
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
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-semibold text-text-muted">
                {t('onboard.fullname_label')}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, fullName: true }))}
                  placeholder={t('onboard.fullname_placeholder')}
                  required
                  className={`w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border text-sm bg-surface text-text placeholder:text-text-muted focus:ring-2 focus:outline-hidden ${
                    nameError ? 'border-danger-border focus:ring-danger-solid' : 'border-border-strong focus:ring-focus-ring'
                  }`}
                />
              </div>
              {nameError && <p className="text-[11px] font-medium text-danger-text">{nameError}</p>}
            </div>

            {/* Father's Name */}
            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-semibold text-text-muted">
                {t('onboard.fathername_label')}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, fatherName: true }))}
                  placeholder={t('onboard.fathername_placeholder')}
                  required
                  className={`w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border text-sm bg-surface text-text placeholder:text-text-muted focus:ring-2 focus:outline-hidden ${
                    fatherNameError ? 'border-danger-border focus:ring-danger-solid' : 'border-border-strong focus:ring-focus-ring'
                  }`}
                />
              </div>
              {fatherNameError && <p className="text-[11px] font-medium text-danger-text">{fatherNameError}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-semibold text-text-muted">
                {t('auth.email_verify_label')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, email: true }))}
                  placeholder="student@example.com"
                  autoComplete="email"
                  required
                  className={`w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border text-sm bg-surface text-text placeholder:text-text-muted focus:ring-2 focus:outline-hidden ${
                    emailError ? 'border-danger-border focus:ring-danger-solid' : 'border-border-strong focus:ring-focus-ring'
                  }`}
                />
              </div>
              {emailError && <p className="text-[11px] font-medium text-danger-text">{emailError}</p>}
            </div>

            {/* Mobile Number with +91 Prefix */}
            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-semibold text-text-muted">
                {t('onboard.mobile_signup_label')}
              </label>
              <div className={`relative flex rounded-xl border overflow-hidden focus-within:ring-2 ${
                phoneError ? 'border-danger-border focus-within:ring-danger-solid' : 'border-border-strong focus-within:ring-focus-ring'
              }`}>
                <div className="bg-surface-subtle px-3.5 py-2.5 text-xs sm:text-sm font-bold text-text-muted border-r border-border-strong flex items-center select-none">
                  +91
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, phone: true }))}
                  placeholder="9830012345"
                  maxLength={16}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-surface text-text placeholder:text-text-muted text-sm focus:outline-hidden"
                />
              </div>
              {phoneError && <p className="text-[11px] font-medium text-danger-text">{phoneError}</p>}
            </div>

            {/* Date of Birth */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.dob_signup_label')}
                </label>
                {dob && dobValidation.valid && (
                  <span className="text-[11px] font-bold text-primary-text">
                    {t('onboard.age_years', { age: formatNumber(calculateAge(dob)) })}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="date"
                  value={dob}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDob(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, dob: true }))}
                  required
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm bg-surface text-text focus:ring-2 focus:outline-hidden ${
                    dobError ? 'border-danger-border focus:ring-danger-solid' : 'border-border-strong focus:ring-focus-ring'
                  }`}
                />
              </div>
              {dobError && <p className="text-[11px] font-medium text-danger-text">{dobError}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-semibold text-text-muted">
                {t('auth.password_rules_label')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, password: true }))}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                  className={`w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-surface text-text placeholder:text-text-muted focus:ring-2 focus:outline-hidden ${
                    passwordError ? 'border-danger-border focus:ring-danger-solid' : 'border-border-strong focus:ring-focus-ring'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && <p className="text-[11px] font-medium text-danger-text">{passwordError}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-semibold text-text-muted">
                {t('auth.confirm_password_label')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, confirmPassword: true }))}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                  className={`w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-surface text-text placeholder:text-text-muted focus:ring-2 focus:outline-hidden ${
                    confirmPasswordError ? 'border-danger-border focus:ring-danger-solid' : 'border-border-strong focus:ring-focus-ring'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer p-1"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPasswordError && <p className="text-[11px] font-medium text-danger-text">{confirmPasswordError}</p>}
            </div>

            {/* DPDP Act Consent Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  required
                  className="mt-1 w-4 h-4 rounded accent-primary cursor-pointer"
                />
                <span className="text-xs text-text-muted leading-relaxed">
                  {t('auth.consent_agree')}{' '}
                  <Link to="/terms" target="_blank" className="font-semibold text-primary-text underline">
                    {t('footer.terms')}
                  </Link>{' '}
                  {t('auth.consent_and')}{' '}
                  <Link to="/privacy-policy" target="_blank" className="font-semibold text-primary-text underline">
                    {t('footer.privacy')}
                  </Link>{' '}
                  {t('auth.consent_dpdp')}
                </span>
              </label>
            </div>

            {/* Submit Button - Disabled until ALL fields are strictly valid */}
            <button
              type="submit"
              disabled={!isFormValid || loading}
              className={`w-full min-h-[46px] py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-card ${
                isFormValid && !loading
                  ? 'bg-action hover:bg-action-hover text-action-fg active:scale-[0.99] cursor-pointer'
                  : 'bg-surface-subtle text-text-muted border border-border cursor-not-allowed'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-action-fg/30 border-t-action-fg rounded-full animate-spin" />
                  <span>{t('auth.creating_account')}</span>
                </>
              ) : (
                <>
                  <span>{t('auth.create_account_btn')}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {!isFormValid && (
              <p className="text-[11px] text-center text-text-muted">
                {t('auth.signup_incomplete_hint')}
              </p>
            )}

          </form>

          {/* Footer Navigation */}
          <div className="text-center pt-2">
            <p className="text-xs text-text-muted">
              {t('auth.already_account')}{' '}
              <Link to="/login" className="font-semibold text-primary-text underline hover:opacity-80">
                {t('auth.sign_in_link')}
              </Link>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

