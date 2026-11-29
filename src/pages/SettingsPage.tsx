import React, { useState } from 'react';
import { 
  User, 
  Settings as SettingsIcon, 
  Moon, 
  Sun, 
  ShieldCheck, 
  Trash2, 
  Bell, 
  Check, 
  ArrowLeft, 
  AlertTriangle, 
  Globe, 
  FileText, 
  ExternalLink 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate, Link } from 'react-router-dom';
import { useI18n } from '../context/LanguageContext';
import { formatDate } from '../services/i18n';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, deleteAccount, theme, toggleTheme } = useApp();
  const { lang, setLang, t } = useI18n();

  const [deadlineAlerts, setDeadlineAlerts] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleSaveSettings = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await deleteAccount();
      if (res.success) {
        setConfirmDeleteOpen(false);
        navigate('/login');
      } else {
        setDeleteError(res.error || t('err.auth.requires_recent_login'));
      }
    } catch (err: any) {
      setDeleteError(err.message || t('err.auth.requires_recent_login'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24 lg:pb-12">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('btn.back')}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text flex items-center gap-2.5">
            <SettingsIcon className="w-6 h-6 text-primary-text" />
            <span>{t('settings.title')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            {t('settings.subtitle')}
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-success-soft text-success-text text-xs font-bold animate-fade-in border border-success-border">
            <Check className="w-4 h-4" />
            <span>{t('settings.saved_toast')}</span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        
        {/* Profile Card */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-7 shadow-card space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-base font-bold text-text flex items-center gap-2">
              <User className="w-4 h-4 text-primary-text" />
              <span>{t('settings.identity')}</span>
            </h2>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
              user?.profileComplete
                ? 'bg-success-soft text-success-text border-success-border'
                : 'bg-warning-soft text-warning-text border-warning-border'
            }`}>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {user?.profileComplete
                  ? t('settings.complete_profile')
                  : t('settings.onboarding_step', { step: user?.onboardingStep || 1 })}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
              <span className="text-text-muted text-xs block">{t('onboard.fullname_label').replace(' *', '')}</span>
              <strong className="text-text text-base">{user?.fullName || user?.name || t('settings.not_recorded')}</strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
              <span className="text-text-muted text-xs block">{t('onboard.field_father').replace(':', '')}</span>
              <strong className="text-text text-base">{user?.fatherName || t('settings.not_recorded')}</strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
              <span className="text-text-muted text-xs block">{t('settings.email_address')}</span>
              <div className="flex items-center justify-between gap-2">
                <strong className="text-text text-base truncate">{user?.email || 'N/A'}</strong>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                  user?.emailVerified
                    ? 'bg-success-soft text-success-text border-success-border'
                    : 'bg-warning-soft text-warning-text border-warning-border'
                }`}>
                  {user?.emailVerified ? t('settings.verified') : t('settings.unverified')}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
              <span className="text-text-muted text-xs block">{t('settings.linked_mobile')}</span>
              <strong className="text-text text-base">
                {user?.phone || user?.mobile ? `+91 ${user.phone || user.mobile}` : t('settings.not_provided')}
              </strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
              <span className="text-text-muted text-xs block">{t('settings.dob')}</span>
              <strong className="text-text text-base">
                {user?.dob ? formatDate(user.dob) : t('settings.not_provided')}
              </strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
              <span className="text-text-muted text-xs block">{t('settings.domicile_state')}</span>
              <strong className="text-text text-base">{user?.domicileState || 'West Bengal'}</strong>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-text-muted">
              {t('settings.modify_prompt')}
            </span>
            <Link
              to="/profile"
              className="py-2 px-4 rounded-xl text-xs font-bold bg-action hover:bg-action-hover text-action-fg transition-colors"
            >
              {t('settings.edit_matching_profile')}
            </Link>
          </div>
        </div>

        {/* Language Preferences: English, Hindi, Bangla */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-7 shadow-card space-y-4">
          <h2 className="text-base font-bold text-text flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary-text" />
            <span>{t('settings.language_pref')}</span>
          </h2>
          <p className="text-xs text-text-muted">
            {t('settings.language_desc')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
            {[
              { code: 'en', label: 'English', sub: 'EN' },
              { code: 'hi', label: 'हिंदी', sub: 'Hindi' },
              { code: 'bn', label: 'বাংলা', sub: 'Bangla' },
            ].map(option => (
              <button
                key={option.code}
                type="button"
                onClick={() => {
                  setLang(option.code as any);
                  handleSaveSettings();
                }}
                className={`p-4 rounded-2xl border text-center transition-all cursor-pointer ${
                  lang === option.code
                    ? 'border-action bg-action-soft text-text font-extrabold shadow-card ring-2 ring-focus-ring/40'
                    : 'border-border bg-surface-subtle text-text-muted hover:border-border-strong hover:text-text'
                }`}
              >
                <div className="text-base font-bold">{option.label}</div>
                <div className="text-xs text-text-muted mt-1">{option.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Appearance & Theme */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-7 shadow-card space-y-4">
          <h2 className="text-base font-bold text-text flex items-center gap-2">
            {theme === 'dark' ? <Moon className="w-4 h-4 text-primary-text" /> : <Sun className="w-4 h-4 text-primary-text" />}
            <span>{t('settings.appearance')}</span>
          </h2>

          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-surface-subtle border border-border">
            <div>
              <div className="font-semibold text-sm text-text">{t('settings.dark_mode')}</div>
              <p className="text-xs text-text-muted">{t('settings.dark_mode_desc')}</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`py-2 px-4 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shrink-0 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-action hover:bg-action-hover text-action-fg'
                  : 'bg-surface border border-border-strong text-text hover:bg-border'
              }`}
            >
              {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-primary-text" />}
              <span>{theme === 'dark' ? t('settings.dark_active') : t('settings.light_active')}</span>
            </button>
          </div>
        </div>

        {/* Notifications & Reminders */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-7 shadow-card space-y-4">
          <h2 className="text-base font-bold text-text flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary-text" />
            <span>{t('settings.deadline_alerts')}</span>
          </h2>

          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-surface-subtle border border-border cursor-pointer">
              <div>
                <div className="font-semibold text-sm text-text">
                  {t('settings.urgent_reminders')}
                </div>
                <p className="text-xs text-text-muted">
                  {t('settings.urgent_reminders_desc')}
                </p>
              </div>
              <input
                type="checkbox"
                checked={deadlineAlerts}
                onChange={(e) => {
                  setDeadlineAlerts(e.target.checked);
                  handleSaveSettings();
                }}
                className="w-5 h-5 rounded accent-primary focus:ring-focus-ring shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Privacy & DPDP Act 2023 Compliance */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-7 shadow-card space-y-4">
          <h2 className="text-base font-bold text-text flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-success-text" />
            <span>{t('settings.privacy_dpdp')}</span>
          </h2>
          <div className="p-4 rounded-2xl bg-surface-subtle border border-border text-xs text-text-muted space-y-2 leading-relaxed">
            <div className="flex items-center gap-2 text-success-text font-bold">
              <Check className="w-4 h-4" />
              <span>{t('settings.zero_aadhaar')}</span>
            </div>
            <p>{t('settings.dpdp_desc')}</p>
            <div className="flex flex-wrap items-center gap-4 pt-2 font-semibold">
              <Link to="/privacy-policy" className="text-primary-text underline hover:opacity-80 inline-flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                <span>{t('footer.privacy')}</span>
              </Link>
              <Link to="/terms" className="text-primary-text underline hover:opacity-80 inline-flex items-center gap-1">
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t('footer.terms')}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Danger Zone: Right to Erasure */}
        <div className="bg-danger-soft rounded-3xl border border-danger-border p-6 sm:p-7 space-y-4">
          <h2 className="text-base font-bold text-danger-text flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-danger-text" />
            <span>{t('settings.danger_zone')}</span>
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-sm text-danger-text">{t('settings.delete_account')}</div>
              <p className="text-xs text-danger-text opacity-90">
                {t('settings.delete_account_desc')}
              </p>
            </div>
            <button
              onClick={() => {
                setDeleteError(null);
                setConfirmDeleteOpen(true);
              }}
              className="py-2.5 px-4 rounded-xl bg-danger-solid hover:bg-danger-solid-hover text-danger-solid-fg font-bold text-xs shrink-0 flex items-center gap-2 shadow-card transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t('settings.delete_btn')}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modal for Permanent Account Deletion */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-xs">
          <div className="bg-surface rounded-3xl p-6 sm:p-8 max-w-md w-full border border-border shadow-elevated space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-danger-soft border border-danger-border text-danger-text flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-text">
              {t('settings.delete_modal_title')}
            </h3>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              {t('settings.delete_modal_desc')}
            </p>

            {deleteError && (
              <div className="p-3 rounded-xl bg-danger-soft border border-danger-border text-danger-text text-xs font-semibold">
                {deleteError}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                disabled={deleteLoading}
                onClick={() => setConfirmDeleteOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-border-strong text-xs sm:text-sm font-semibold text-text hover:bg-surface-subtle disabled:opacity-50 cursor-pointer"
              >
                {t('btn.cancel')}
              </button>
              <button
                disabled={deleteLoading}
                onClick={handleDeleteAccount}
                className="flex-1 py-2.5 rounded-xl bg-danger-solid hover:bg-danger-solid-hover text-danger-solid-fg text-xs sm:text-sm font-bold shadow-card disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {deleteLoading ? (
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>{t('settings.delete_confirm')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
