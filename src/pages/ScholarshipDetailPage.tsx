import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertTriangle,
  ShieldCheck,
  Building,
  IndianRupee,
  Share2,
  Check,
  FileCheck2,
  ClipboardList
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatNumber, formatDate, getLocalizedText } from '../services/i18n';
import { StatusBadge } from '../components/StatusBadge';
import { MatchResultBadge } from '../components/MatchResultBadge';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { evaluateEligibility, getDocumentReadiness, normalizeScholarshipCriteria } from '../services/matcher';
import { generateApplicationKitPdf } from '../services/pdfGenerator';
import { BookmarkStatus } from '../types';

export const ScholarshipDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { scholarships, profile, checklist, bookmarks, updateBookmark, evaluations } = useApp();
  const { lang, t } = useI18n();

  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const scholarship = scholarships.find((s) => s.id === id);

  if (!scholarship) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-text">{t('detail.not_found_title')}</h2>
        <p className="text-text-muted text-sm">{t('detail.not_found_sub')}</p>
        <Link
          to="/scholarships"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-action text-action-fg text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('detail.back_directory')}</span>
        </Link>
      </div>
    );
  }

  const evaluation = evaluations[scholarship.id] || evaluateEligibility(scholarship, profile, lang);
  const criteria = normalizeScholarshipCriteria(scholarship);
  const docReadiness = getDocumentReadiness(scholarship, checklist);

  const isBookmarked = !!bookmarks[scholarship.id];
  const currentBookmarkStatus: BookmarkStatus = bookmarks[scholarship.id]?.status || 'will_apply';

  const descText = getLocalizedText(scholarship.description, lang);
  const eligText = getLocalizedText(scholarship.eligibilityText, lang);
  const howToApplyText = getLocalizedText(scholarship.howToApply, lang);

  const getDeadlineCountdown = () => {
    if (!scholarship.deadline) return null;
    const target = new Date(scholarship.deadline).getTime();
    const now = new Date().getTime();
    const diff = target - now;
    if (diff <= 0) return { days: 0, isPassed: true };
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return { days, isPassed: false };
  };

  const countdown = getDeadlineCountdown();

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await generateApplicationKitPdf(scholarship, profile, checklist);
    } catch (err) {
      console.warn('Failed to generate PDF:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const displayStatus = evaluation.isExpiredOrClosed ? 'CLOSED' : scholarship.status;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24 lg:pb-12">
      {/* Top Breadcrumb & Share */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-text-muted hover:text-text transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('btn.back')}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-strong bg-surface text-xs font-semibold text-text hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-success-text" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? t('btn.copied_link') : t('btn.share')}</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (Content) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-card overflow-hidden">
            {scholarship.imageUrl && (
              <div className="-mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-6 aspect-16/9 max-h-72 overflow-hidden bg-surface-subtle border-b border-border">
                <img
                  src={scholarship.imageUrl}
                  alt={scholarship.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-soft text-primary-text border border-border">
                {t('detail.scheme_suffix', { provider: scholarship.provider })}
              </span>
              <StatusBadge status={displayStatus} deadline={scholarship.deadline} size="md" />
              {evaluation.criteriaIncomplete && !evaluation.isExpiredOrClosed && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-warning-soft text-warning-text border border-warning-border">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Criteria incomplete</span>
                </span>
              )}
              {scholarship.level.map((lvl) => (
                <span key={lvl} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-subtle border border-border text-text-muted uppercase">
                  {lvl}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight leading-snug">
              {scholarship.name}
            </h1>

            {descText && (
              <p className="text-sm sm:text-base text-text-muted leading-relaxed font-normal">
                {descText}
              </p>
            )}

            {scholarship.amount && (
              <div className="inline-flex items-center gap-2 p-3 rounded-xl bg-surface-subtle border border-border text-text text-sm font-semibold">
                <IndianRupee className="w-4 h-4 text-text-muted shrink-0" />
                <span>{t('detail.benefit')} {scholarship.amount}</span>
              </div>
            )}
          </div>

          {/* Detailed Eligibility Section */}
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-card">
            <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
              <Building className="w-5 h-5 text-primary-text" />
              <span>{t('detail.eligibility_title')}</span>
            </h2>

            {evaluation.criteriaIncomplete && !evaluation.isExpiredOrClosed && (
              <div className="p-3.5 rounded-2xl bg-warning-soft border border-warning-border text-warning-text text-xs sm:text-sm flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="block">Official portal verification required</strong>
                  <span>
                    {criteria.incompleteReasons && criteria.incompleteReasons.length > 0
                      ? criteria.incompleteReasons.join(' ')
                      : 'Some criteria for this scheme are not fully verified in structured form. Check the official notification before applying.'}
                  </span>
                </div>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-surface-subtle border border-border text-sm leading-relaxed text-text">
              <p className="whitespace-pre-line font-medium">
                {eligText}
              </p>
            </div>

            {/* Normalized Criteria breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                <strong>Domicile / States:</strong>{' '}
                {criteria.states === 'all' ? 'All India' : criteria.states.join(', ')}
              </div>
              {criteria.maxIncome !== null && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>{t('detail.rule_income')}</strong>{' '}
                  {t('detail.rule_income_val', { amount: formatNumber(criteria.maxIncome) })}
                </div>
              )}
              {criteria.minPercentage !== null && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>Minimum Marks:</strong> {formatNumber(criteria.minPercentage)}% ({criteria.percentageBasis || 'latest'})
                </div>
              )}
              {criteria.minCGPA != null && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>Minimum CGPA:</strong> {formatNumber(criteria.minCGPA)} / 10
                </div>
              )}
              {criteria.courses.length > 0 && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>Eligible Courses / Streams:</strong> {criteria.courses.join(', ')}
                </div>
              )}
              {criteria.genders.length > 0 && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>{t('detail.rule_gender')}</strong> {criteria.genders.join(', ')}
                </div>
              )}
              {criteria.categories.length > 0 && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>{t('detail.rule_categories')}</strong> {criteria.categories.join(', ')}
                </div>
              )}
              {criteria.minorityCommunities.length > 0 && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>Minority Communities:</strong> {criteria.minorityCommunities.join(', ')}
                </div>
              )}
              {criteria.entranceExamRequired && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>Entrance Exam:</strong> {criteria.entranceExamRequired}
                  {criteria.maxRank !== null ? ` (Rank <= ${formatNumber(criteria.maxRank)})` : ''}
                </div>
              )}
              {(criteria.minAge !== null || criteria.maxAge !== null) && (
                <div className="p-3 rounded-xl bg-surface-subtle border border-border text-text">
                  <strong>Age Limit:</strong>{' '}
                  {criteria.minAge ?? 'Any'} – {criteria.maxAge ?? 'Any'} years
                </div>
              )}
            </div>
          </div>

          {/* How to Apply Section */}
          {howToApplyText && (
            <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-card">
              <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-primary-text" />
                <span>{t('detail.how_to_apply')}</span>
              </h2>
              <div className="p-4 rounded-2xl bg-surface-subtle border border-border text-sm leading-relaxed text-text">
                <p className="whitespace-pre-line font-medium">{howToApplyText}</p>
              </div>
            </div>
          )}

          {/* Timeline & Milestones */}
          {scholarship.timeline && (
            scholarship.timeline.startDate ||
            scholarship.timeline.lastDate ||
            scholarship.timeline.verificationDate ||
            scholarship.timeline.resultDate ||
            (scholarship.timeline.milestones && scholarship.timeline.milestones.length > 0)
          ) && (
            <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-card">
              <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-text" />
                <span>Schedule &amp; Milestones</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                {scholarship.timeline.startDate && (
                  <div className="p-3 rounded-xl bg-surface-subtle border border-border">
                    <span className="text-text-muted block text-xs">Application Start</span>
                    <strong className="text-text tabular-nums">{formatDate(scholarship.timeline.startDate)}</strong>
                  </div>
                )}
                {(scholarship.timeline.lastDate || scholarship.deadline) && (
                  <div className="p-3 rounded-xl bg-surface-subtle border border-border">
                    <span className="text-text-muted block text-xs">Last Date</span>
                    <strong className="text-text tabular-nums">{formatDate(scholarship.timeline.lastDate || scholarship.deadline!)}</strong>
                  </div>
                )}
                {scholarship.timeline.verificationDate && (
                  <div className="p-3 rounded-xl bg-surface-subtle border border-border">
                    <span className="text-text-muted block text-xs">Institute Verification Deadline</span>
                    <strong className="text-text tabular-nums">{formatDate(scholarship.timeline.verificationDate)}</strong>
                  </div>
                )}
                {scholarship.timeline.resultDate && (
                  <div className="p-3 rounded-xl bg-surface-subtle border border-border">
                    <span className="text-text-muted block text-xs">Expected Result Date</span>
                    <strong className="text-text tabular-nums">{formatDate(scholarship.timeline.resultDate)}</strong>
                  </div>
                )}
              </div>
              {scholarship.timeline.milestones && scholarship.timeline.milestones.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border">
                  {scholarship.timeline.milestones.map((ms) => (
                    <div key={ms.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2 border-b last:border-b-0 border-border text-xs sm:text-sm">
                      <div>
                        <span className="font-semibold text-text">{ms.title}</span>
                        {ms.note && <p className="text-xs text-text-muted">{ms.note}</p>}
                      </div>
                      <span className="font-mono text-xs text-primary-text tabular-nums shrink-0">
                        {ms.date ? formatDate(ms.date) : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Required Documents Section */}
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-primary-text" />
                <span>{t('detail.docs_title')}</span>
              </h2>
              <Link to="/documents" className="text-xs font-semibold text-primary-text hover:underline shrink-0">
                {t('detail.manage_docs')}
              </Link>
            </div>

            <p className="text-xs sm:text-sm text-text-muted">
              {t('detail.docs_sub')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scholarship.documentsRequired.map((docName) => {
                const isReady = docReadiness.readyDocuments.includes(docName);
                return (
                  <div
                    key={docName}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-colors ${
                      isReady
                        ? 'bg-success-soft border-success-border'
                        : 'bg-surface-subtle border-border'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isReady ? (
                        <CheckCircle2 className="w-5 h-5 text-success-text" />
                      ) : (
                        <Clock className="w-5 h-5 text-text-muted" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-text">
                        {docName}
                      </div>
                      <span className={`text-[11px] font-medium ${isReady ? 'text-success-text' : 'text-text-muted'}`}>
                        {isReady ? t('detail.doc_ready') : t('detail.doc_pending')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <DisclaimerBanner />
        </div>

        {/* Right Sticky Column (Action & Match Panel) */}
        <div className="space-y-6 lg:sticky lg:top-20">
          {/* Match Result Card with Full "Why?" Criterion Breakdown */}
          <div className="bg-surface rounded-3xl border border-border p-6 space-y-4 shadow-card">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              {t('detail.match_analysis')}
            </h3>

            <div className="flex items-center justify-between gap-2">
              <MatchResultBadge status={evaluation.status} size="md" />
              <span
                className={`px-3 py-1 rounded-full text-xs font-black border shrink-0 tabular-nums ${
                  evaluation.group === 'eligible'
                    ? 'text-success-text bg-success-soft border-success-border'
                    : evaluation.group === 'almost_eligible'
                    ? 'text-warning-text bg-warning-soft border-warning-border'
                    : 'text-danger-text bg-danger-soft border-danger-border'
                }`}
              >
                {t('detail.match_pct', { pct: evaluation.matchPercentage })}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-surface-subtle border border-border text-xs text-text leading-relaxed">
              {evaluation.summaryReason}
            </div>

            {/* Full Criteria Breakdown */}
            {evaluation.criteriaChecks.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-text">Why? — Criterion-by-criterion check</div>
                <ul className="space-y-2 text-xs">
                  {evaluation.criteriaChecks.map((chk) => (
                    <li
                      key={chk.key}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-surface-subtle border border-border"
                    >
                      {chk.outcome === 'PASS' ? (
                        <CheckCircle2 className="w-4 h-4 text-success-text shrink-0 mt-0.5" />
                      ) : chk.outcome === 'FAIL' ? (
                        <XCircle className="w-4 h-4 text-danger-text shrink-0 mt-0.5" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-warning-text shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="font-bold text-text flex items-center justify-between gap-2">
                          <span>{chk.label}</span>
                          <span
                            className={`text-[10px] font-extrabold uppercase ${
                              chk.outcome === 'PASS'
                                ? 'text-success-text'
                                : chk.outcome === 'FAIL'
                                ? 'text-danger-text'
                                : 'text-warning-text'
                            }`}
                          >
                            {chk.outcome}
                          </span>
                        </div>
                        <div className="text-text-muted">Your value: <strong className="text-text">{chk.studentValue}</strong></div>
                        <div className="text-text-muted">Required: {chk.requiredValue}</div>
                        <div className="text-text-muted">{chk.reason}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {evaluation.missingRequirements.length > 0 && (
              <div className="p-3 rounded-xl bg-warning-soft border border-warning-border text-xs text-warning-text space-y-2">
                <p className="font-semibold">
                  Missing profile info: {evaluation.missingRequirements.join(', ')}
                </p>
                <Link
                  to="/profile"
                  className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-action text-action-fg font-bold hover:bg-action-hover transition-colors"
                >
                  Complete profile
                </Link>
              </div>
            )}

            {scholarship.status === 'OPEN' && countdown && !evaluation.isExpiredOrClosed && (
              <div className="pt-3 border-t border-border">
                <div className="flex items-center gap-2 text-xs font-semibold text-text">
                  <Calendar className="w-4 h-4 text-warning-text" />
                  <span>{t('detail.closing_date', { date: scholarship.deadline ? formatDate(scholarship.deadline) : '' })}</span>
                </div>
                {!countdown.isPassed ? (
                  <div className="mt-1.5 text-xs font-bold text-text-muted">
                    {countdown.days === 1
                      ? t('detail.day_remaining_cycle')
                      : t('detail.days_remaining_cycle', { days: countdown.days })}
                  </div>
                ) : (
                  <div className="mt-1.5 text-xs font-semibold text-danger-text">
                    {t('detail.cycle_completed')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action / Application Box */}
          <div className="bg-surface rounded-3xl border border-border p-6 space-y-4 shadow-card">
            {scholarship.portalUrl ? (
              <a
                href={scholarship.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-action hover:bg-action-hover text-action-fg flex items-center justify-center gap-2 shadow-card transition-all text-center"
              >
                <span>{t('btn.apply_official_portal')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <div className="p-3 text-center text-xs text-text-muted bg-surface-subtle rounded-xl">
                {t('detail.check_college_portal')}
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm border border-border-strong hover:bg-surface-subtle text-text flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-text-muted" />
              <span>{downloadingPdf ? t('btn.preparing_pdf') : t('btn.download_app_pdf')}</span>
            </button>

            <div className="pt-3 border-t border-border space-y-2">
              <label className="text-xs font-semibold text-text-muted">
                {t('detail.tracker_label')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['will_apply', 'applied', 'not_applying'] as BookmarkStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateBookmark(scholarship.id, isBookmarked && currentBookmarkStatus === st ? null : st)}
                    className={`py-2 px-1 text-[11px] font-bold rounded-lg border text-center transition-colors cursor-pointer ${
                      isBookmarked && currentBookmarkStatus === st
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-surface-subtle text-text-muted border-border hover:border-border-strong'
                    }`}
                  >
                    {st === 'will_apply' && t('detail.will_apply')}
                    {st === 'applied' && t('status.applied')}
                    {st === 'not_applying' && t('detail.skipping')}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[11px] text-text-muted text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-success-text" />
              <span>{t('detail.free_offline_kit')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-30 p-3 bg-surface/95 backdrop-blur-md border-t border-border shadow-elevated flex items-center gap-3">
        {scholarship.portalUrl ? (
          <a
            href={scholarship.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-action text-action-fg flex items-center justify-center gap-2 shadow-card text-center"
          >
            <span>{t('btn.apply_official_portal')}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <span className="flex-1 text-xs text-center text-text-muted py-3">{t('card.check_official')}</span>
        )}

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="p-3 rounded-xl border border-border-strong bg-surface-subtle text-text shrink-0 cursor-pointer"
          title={t('btn.download_pdf')}
        >
          <Download className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
