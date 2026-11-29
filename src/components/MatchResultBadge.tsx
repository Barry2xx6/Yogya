import React from 'react';
import { MatchResultStatus } from '../types';
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, UserPlus } from 'lucide-react';
import { useI18n } from '../context/LanguageContext';

interface Props {
  status: MatchResultStatus;
  size?: 'sm' | 'md';
}

export const MatchResultBadge: React.FC<Props> = ({ status, size = 'sm' }) => {
  const { t } = useI18n();
  const isSm = size === 'sm';
  const textClasses = isSm ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5';

  switch (status) {
    case 'Likely eligible':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-md bg-success-soft text-success-text border border-success-border ${textClasses}`}
        >
          <CheckCircle2 className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>{t('match.likely')}</span>
        </span>
      );

    case 'Possibly eligible (check conditions)':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-md bg-warning-soft text-warning-text border border-warning-border ${textClasses}`}
        >
          <AlertTriangle className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>{t('match.possibly')}</span>
        </span>
      );

    case 'Not eligible':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-danger-soft text-danger-text border border-danger-border ${textClasses}`}
        >
          <XCircle className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>{t('match.not')}</span>
        </span>
      );

    case 'Profile not completed':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-surface-subtle text-text-muted border border-border ${textClasses}`}
        >
          <UserPlus className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>{t('match.check_profile')}</span>
        </span>
      );

    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-info-soft text-info-text border border-info-border ${textClasses}`}
        >
          <HelpCircle className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>{t('match.check_site')}</span>
        </span>
      );
  }
};
