import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Scholarship } from '../types';
import { StatusBadge } from './StatusBadge';
import { MatchResultBadge } from './MatchResultBadge';
import { evaluateEligibility, getDocumentReadiness } from '../services/matcher';
import { useApp } from '../context/AppContext';
import {
  Bookmark,
  ArrowRight,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from 'lucide-react';
import { useI18n } from '../context/LanguageContext';
import { formatDate, formatNumber } from '../services/i18n';

interface Props {
  scholarship: Scholarship;
}

export const ScholarshipCard: React.FC<Props> = ({ scholarship }) => {
  const { profile, checklist, bookmarks, updateBookmark, isAuthenticated, evaluations } = useApp();
  const { lang, t } = useI18n();
  const [showWhy, setShowWhy] = useState(false);

  const isBookmarked = !!bookmarks[scholarship.id];
  const bookmarkStatus = bookmarks[scholarship.id]?.status;

  const evaluation = evaluations[scholarship.id] || evaluateEligibility(scholarship, profile, lang);
  const docReadiness = getDocumentReadiness(scholarship, checklist);

  const handleToggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    if (isBookmarked) {
      updateBookmark(scholarship.id, null);
    } else {
      updateBookmark(scholarship.id, 'will_apply');
    }
  };

  const providerColor =
    {
      'West Bengal': 'bg-success-soft text-success-text border-success-border',
      Central: 'bg-info-soft text-info-text border-info-border',
      Private: 'bg-primary-soft text-primary-text border-border',
      Fellowship: 'bg-accent-soft text-accent-text border-warning-border',
      Other: 'bg-surface-subtle text-text-muted border-border'
    }[scholarship.provider] || 'bg-surface-subtle text-text-muted border-border';

  const matchPct = evaluation.matchPercentage;
  const matchColor =
    evaluation.group === 'eligible'
      ? 'text-success-text bg-success-soft border-success-border'
      : evaluation.group === 'almost_eligible'
      ? 'text-warning-text bg-warning-soft border-warning-border'
      : 'text-danger-text bg-danger-soft border-danger-border';

  const displayStatus = evaluation.isExpiredOrClosed ? 'CLOSED' : scholarship.status;

  return (
    <div className="group relative flex flex-col justify-between bg-surface rounded-2xl border border-border hover:border-border-strong shadow-card hover:shadow-elevated transition-all duration-200 p-5 overflow-hidden min-w-0">
      <div className="min-w-0">
        {scholarship.imageUrl && (
          <div className="-mx-5 -mt-5 mb-4 aspect-16/9 overflow-hidden bg-surface-subtle border-b border-border">
            <img
              src={scholarship.imageUrl}
              alt={scholarship.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
            />
          </div>
        )}

        {/* Top Header Row: Provider, Status Badge, Match %, Bookmark */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className={`px-2 py-0.5 text-xs font-semibold rounded-md border ${providerColor}`}>
              {scholarship.provider}
            </span>
            <StatusBadge status={displayStatus} deadline={scholarship.deadline} />
            {evaluation.criteriaIncomplete && !evaluation.isExpiredOrClosed && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-warning-soft text-warning-text border border-warning-border whitespace-nowrap">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>Criteria incomplete</span>
              </span>
            )}
            {scholarship.featured && (
              <span className="text-[11px] font-semibold text-accent-text">· Featured</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-extrabold border font-mono tabular-nums ${matchColor}`}
              title={t('card.match_score')}
            >
              {formatNumber(matchPct)}% {t('card.match_score')}
            </span>

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleToggleBookmark}
                aria-label={isBookmarked ? t('card.remove_bookmark') : t('card.save_later')}
                title={isBookmarked ? `${bookmarkStatus || t('nav.saved')}` : t('card.save_later')}
                className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'text-accent-text bg-accent-soft hover:bg-surface-subtle'
                    : 'text-text-muted hover:text-text hover:bg-surface-subtle'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <Link
          to={`/scholarships/${scholarship.id}`}
          className="block rounded-lg group-hover:text-primary-text transition-colors"
        >
          <h3 className="font-bold text-base sm:text-lg text-text line-clamp-2 leading-snug tracking-tight break-words">
            {scholarship.name}
          </h3>
        </Link>

        {/* Amount & Deadline row (normal text color, never green) */}
        <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-xl bg-surface-subtle border border-border text-xs">
          <div className="min-w-0">
            <span className="text-[11px] text-text-muted font-medium block">
              {t('card.amount_label')}
            </span>
            <strong className="text-text font-bold truncate block">
              {scholarship.amount || t('card.grant_waiver')}
            </strong>
          </div>
          <div className="min-w-0">
            <span className="text-[11px] text-text-muted font-medium block">
              {t('card.deadline_label')}
            </span>
            <span className="text-text font-semibold truncate block tabular-nums">
              {scholarship.deadline
                ? formatDate(scholarship.deadline, { day: 'numeric', month: 'short', year: 'numeric' })
                : t('card.check_official')}
            </span>
          </div>
        </div>

        {/* Clear Eligibility Reason Snippet + Expandable "Why?" Panel */}
        <div className="my-2.5 text-xs leading-relaxed space-y-2">
          <div
            className={`p-2.5 rounded-xl border ${
              evaluation.group === 'eligible'
                ? 'text-success-text bg-success-soft border-success-border'
                : evaluation.group === 'almost_eligible'
                ? 'text-warning-text bg-warning-soft border-warning-border'
                : 'text-danger-text bg-danger-soft border-danger-border'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5 min-w-0">
                {evaluation.group === 'eligible' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : evaluation.group === 'almost_eligible' ? (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <span className="line-clamp-2 break-words">{evaluation.summaryReason}</span>
              </div>
              {evaluation.criteriaChecks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowWhy((v) => !v)}
                  aria-expanded={showWhy}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-surface/80 text-text border border-border text-[11px] font-bold shrink-0 cursor-pointer hover:bg-surface"
                >
                  <span>Why?</span>
                  {showWhy ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              )}
            </div>

            {showWhy && evaluation.criteriaChecks.length > 0 && (
              <ul className="mt-2.5 pt-2.5 border-t border-border/50 space-y-1.5 text-[11px] text-text bg-surface rounded-lg p-2.5">
                {evaluation.criteriaChecks.map((chk) => (
                  <li key={chk.key} className="flex items-start gap-1.5">
                    {chk.outcome === 'PASS' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-success-text shrink-0 mt-0.5" />
                    ) : chk.outcome === 'FAIL' ? (
                      <XCircle className="w-3.5 h-3.5 text-danger-text shrink-0 mt-0.5" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5 text-warning-text shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-text">
                        {chk.label}: <span className="font-normal text-text-muted">{chk.studentValue}</span>
                      </div>
                      <div className="text-text-muted break-words">
                        Required: {chk.requiredValue} — {chk.reason}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {evaluation.missingRequirements.length > 0 && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-surface-subtle border border-border">
              <span className="text-[11px] text-text-muted truncate">
                Missing: {evaluation.missingRequirements.slice(0, 2).join(', ')}
                {evaluation.missingRequirements.length > 2 ? ` +${evaluation.missingRequirements.length - 2}` : ''}
              </span>
              <Link
                to="/profile"
                className="text-[11px] font-bold text-primary-text hover:underline shrink-0"
              >
                Complete profile
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer / CTA */}
      <div className="pt-3 border-t border-border mt-auto">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <MatchResultBadge status={evaluation.status} size="sm" />
          <span className="text-[11px] text-text-muted flex items-center gap-1 tabular-nums">
            <FileCheck className="w-3.5 h-3.5 text-primary-text" />
            <span>
              {formatNumber(docReadiness.readyDocuments.length)}/
              {formatNumber(scholarship.documentsRequired.length)} {t('card.docs_ready')}
            </span>
          </span>
        </div>

        <Link
          to={`/scholarships/${scholarship.id}`}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-surface-subtle hover:bg-action hover:text-action-fg text-text transition-colors"
        >
          <span>{t('btn.view_details')}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
};
