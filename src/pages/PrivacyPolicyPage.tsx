import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock } from 'lucide-react';
import { useI18n } from '../context/LanguageContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-xs font-bold text-primary-text underline hover:opacity-80"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('legal.back_home')}</span>
        </Link>

        <div className="bg-surface rounded-3xl p-6 sm:p-10 border border-border shadow-card space-y-6">
          <div className="border-b border-border pb-4 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success-soft border border-success-border text-xs font-bold text-success-text">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('privacy.badge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
              {t('privacy.title')}
            </h1>
            <p className="text-xs text-text-muted">
              {t('privacy.effective')}
            </p>
          </div>

          <div className="space-y-6 text-xs sm:text-sm text-text leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('privacy.s1_h')}</h2>
              <p className="text-text-muted">{t('privacy.s1_p')}</p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('privacy.s2_h')}</h2>
              <p className="text-text-muted">{t('privacy.s2_p')}</p>
              <ul className="list-disc pl-5 space-y-1 text-text-muted">
                <li>{t('privacy.s2_li1')}</li>
                <li>{t('privacy.s2_li2')}</li>
                <li>{t('privacy.s2_li3')}</li>
              </ul>
            </section>

            <section className="space-y-2 p-4 rounded-2xl bg-warning-soft border border-warning-border text-warning-text">
              <h3 className="font-bold flex items-center gap-2 text-sm">
                <Lock className="w-4 h-4 shrink-0" />
                <span>{t('privacy.never_h')}</span>
              </h3>
              <p className="text-xs">{t('privacy.never_p')}</p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('privacy.s3_h')}</h2>
              <p className="text-text-muted">
                {t('privacy.s3_p')}{' '}
                <code className="font-mono text-xs bg-surface-subtle text-text px-1.5 py-0.5 rounded border border-border">users/{'{uid}'}</code>
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('privacy.s4_h')}</h2>
              <p className="text-text-muted">{t('privacy.s4_p')}</p>
              <ul className="list-disc pl-5 space-y-1 text-text-muted">
                <li>{t('privacy.s4_li1')}</li>
                <li>{t('privacy.s4_li2')}</li>
                <li>{t('privacy.s4_li3')}</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('privacy.s5_h')}</h2>
              <p className="font-semibold text-danger-text">
                {t('privacy.s5_p')}
              </p>
            </section>
          </div>

          <div className="pt-4 border-t border-border flex justify-between items-center text-xs text-text-muted">
            <span>Yogya • {t('brand.tagline')}</span>
            <Link to="/terms" className="font-bold text-primary-text underline hover:opacity-80">
              {t('privacy.view_terms')}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
