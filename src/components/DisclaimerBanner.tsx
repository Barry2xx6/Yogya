import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import { useI18n } from '../context/LanguageContext';

export const MANDATORY_DISCLAIMER_TEXT =
  'Yogya is an independent guide. Eligibility is decided by the scholarship provider. Always apply on the official portal.';

export const PRIVACY_NOTICE_TEXT =
  'Your details stay on this device only. Nothing is uploaded or sent anywhere.';

export const DisclaimerBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useI18n();

  if (compact) {
    return (
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-warning-soft border border-warning-border text-xs text-warning-text">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="font-semibold">{t('disclaimer.notice_prefix')} </strong>
          {t('disclaimer.mandatory')}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-warning-soft border border-warning-border shadow-card">
      <div className="flex items-start gap-3">
        <div className="p-1.5 rounded-lg bg-surface text-warning-text border border-warning-border shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </div>
        <div className="text-xs sm:text-sm text-warning-text min-w-0">
          <span className="font-semibold block sm:inline mr-1">{t('disclaimer.official_prefix')}</span>
          <span className="leading-relaxed break-words">{t('disclaimer.mandatory')}</span>
        </div>
      </div>
    </div>
  );
};

export const PrivacyNotice: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success-soft border border-success-border text-xs font-medium text-success-text">
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
      <span>{t('privacy.device_only')}</span>
    </div>
  );
};
