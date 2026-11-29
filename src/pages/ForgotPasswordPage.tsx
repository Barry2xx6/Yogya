import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Mail, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { BrandLogo } from '../components/BrandLogo';

export const ForgotPasswordPage: React.FC = () => {
  const { resetPassword } = useApp();
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError(t('val.email_invalid'));
      return;
    }

    setLoading(true);
    const res = await resetPassword(trimmedEmail);
    setLoading(false);

    if (res.success) {
      setSuccess(true);
    } else {
      setError(res.error || t('err.reset_failed'));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-background">
      
      <div className="w-full max-w-md space-y-6 min-w-0">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <BrandLogo sizeClass="w-11 h-11" radiusClass="rounded-2xl" />
            <span className="text-2xl font-black tracking-tight text-text">
              Yogya
            </span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-text tracking-tight">
            {t('forgot.title')}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted">
            {t('forgot.sub')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-5">
          
          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-danger-soft border border-danger-border text-xs sm:text-sm text-danger-text flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center space-y-4 py-4 animate-fade-in">
              <div className="w-12 h-12 rounded-2xl bg-success-soft border border-success-border text-success-text flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-text">
                {t('forgot.sent_title')}
              </h2>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {t('forgot.sent_desc', { email })}
              </p>
              <Link
                to="/login"
                className="w-full inline-flex items-center justify-center py-3 px-4 rounded-xl font-bold text-sm bg-action hover:bg-action-hover text-action-fg shadow-card transition-colors"
              >
                {t('forgot.return_login')}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('forgot.email_label')}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] py-3 px-4 rounded-xl font-bold text-sm bg-action hover:bg-action-hover text-action-fg shadow-card transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? t('forgot.sending') : t('forgot.send_btn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Back to Login */}
          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-text underline hover:opacity-80"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('forgot.back_login')}</span>
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
};
