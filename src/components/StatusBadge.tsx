import React from 'react';
import { ScholarshipStatus } from '../types';
import { AlertCircle, Clock, XCircle, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../context/LanguageContext';
import { formatDate } from '../services/i18n';

interface Props {
  status: ScholarshipStatus;
  deadline?: string;
  size?: 'sm' | 'md';
  displayMode?: 'open' | 'closing_soon' | 'approved' | 'rejected';
  showDeadline?: boolean;
}

export const StatusBadge: React.FC<Props> = ({
  status,
  deadline,
  size = 'sm',
  displayMode,
  showDeadline = true
}) => {
  const { t } = useI18n();
  const isSm = size === 'sm';
  const textClasses = isSm ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5';

  if (displayMode === 'closing_soon') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-warning-soft text-warning-text border border-warning-border whitespace-nowrap ${textClasses}`}
      >
        <Clock className={isSm ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
        <span>{t('badge.closing_soon')}</span>
      </span>
    );
  }

  if (displayMode === 'approved') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-success-soft text-success-text border border-success-border whitespace-nowrap ${textClasses}`}
      >
        <CheckCircle2 className={isSm ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
        <span>{t('badge.approved')}</span>
      </span>
    );
  }

  if (displayMode === 'rejected') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-danger-soft text-danger-text border border-danger-border whitespace-nowrap ${textClasses}`}
      >
        <XCircle className={isSm ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
        <span>{t('badge.rejected')}</span>
      </span>
    );
  }

  switch (status) {
    case 'OPEN':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-success-soft text-success-text border border-success-border whitespace-nowrap ${textClasses}`}
        >
          <CheckCircle2 className={isSm ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
          <span>{t('badge.open')}</span>
          {showDeadline && deadline && (
            <span className="hidden sm:inline-block text-[11px] font-normal opacity-85 border-l border-success-border pl-1.5 tabular-nums">
              {t('badge.till')} {formatDate(deadline, { day: 'numeric', month: 'short' })}
            </span>
          )}
        </span>
      );

    case 'CLOSED':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-full bg-danger-soft text-danger-text border border-danger-border ${textClasses}`}
        >
          <XCircle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>{t('badge.closed')}</span>
        </span>
      );

    case 'CHECK OFFICIAL SITE':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-full bg-warning-soft text-warning-text border border-warning-border ${textClasses}`}
        >
          <AlertCircle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>{t('badge.check_official')}</span>
        </span>
      );

    case 'EXAM-CYCLE BASED':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-full bg-primary-soft text-primary-text border border-border ${textClasses}`}
        >
          <Clock className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>{t('badge.exam_cycle')}</span>
        </span>
      );

    case 'RENEWAL ONLY':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-full bg-info-soft text-info-text border border-info-border ${textClasses}`}
        >
          <RotateCcw className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>{t('badge.renewal_only')}</span>
        </span>
      );

    case 'DISCONTINUED':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-full bg-surface-subtle text-text-muted border border-border-strong ${textClasses}`}
        >
          <span>{t('badge.discontinued')}</span>
        </span>
      );

    default:
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-full bg-surface-subtle text-text-muted border border-border ${textClasses}`}
        >
          <span>{status}</span>
        </span>
      );
  }
};
