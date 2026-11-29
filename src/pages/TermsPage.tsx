import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, AlertTriangle } from 'lucide-react';
import { useI18n } from '../context/LanguageContext';

export const TermsPage: React.FC = () => {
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-subtle border border-border text-xs font-bold text-primary-text">
              <FileText className="w-3.5 h-3.5" />
              <span>{t('terms.badge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
              {t('terms.title')}
            </h1>
            <p className="text-xs text-text-muted">
              {t('terms.updated')}
            </p>
          </div>

          <div className="space-y-6 text-xs sm:text-sm text-text leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('terms.s1_h')}</h2>
              <p className="text-text-muted">{t('terms.s1_p')}</p>
            </section>

            <section className="space-y-2 p-4 rounded-2xl bg-warning-soft border border-warning-border text-warning-text">
              <h3 className="font-bold flex items-center gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{t('terms.notice_h')}</span>
              </h3>
              <p className="text-xs">{t('terms.notice_p')}</p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('terms.s2_h')}</h2>
              <p className="text-text-muted">{t('terms.s2_p')}</p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('terms.s3_h')}</h2>
              <p className="text-text-muted">{t('terms.s3_p')}</p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text">{t('terms.s4_h')}</h2>
              <p className="text-text-muted">{t('terms.s4_p')}</p>
            </section>
          </div>

          <div className="pt-4 border-t border-border flex justify-between items-center text-xs text-text-muted">
            <span>Yogya • {t('brand.tagline')}</span>
            <Link to="/privacy-policy" className="font-bold text-primary-text underline hover:opacity-80">
              {t('terms.view_privacy')}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
