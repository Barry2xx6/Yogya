import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  HelpCircle,
  Search,
  ArrowRight,
  RotateCcw,
  IndianRupee,
  Clock,
  ShieldAlert,
  Mail,
  Send,
  ExternalLink,
  Tag,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatNumber, formatDate, getLocalizedText } from '../services/i18n';
import { EligibilityGroup, ApplicationStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const DashboardPage: React.FC = () => {
  const {
    user,
    userDoc,
    scholarships,
    evaluations,
    isEmailVerified,
    resendVerificationEmail,
    updateApplicationStatus
  } = useApp();
  const { lang, t } = useI18n();

  const [activeTab, setActiveTab] = useState<EligibilityGroup>('eligible');
  const [trackerFilter, setTrackerFilter] = useState<'ALL' | ApplicationStatus>('ALL');
  const [expandedWhyIds, setExpandedWhyIds] = useState<Record<string, boolean>>({});

  // Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterState, setFilterState] = useState<string>('ALL');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'match' | 'deadline'>('match');

  // Email verification resend state
  const [resendingEmail, setResendingEmail] = useState(false);
  const [emailSentNotice, setEmailSentNotice] = useState(false);

  const toggleWhy = (id: string) => {
    setExpandedWhyIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResendVerification = async () => {
    setResendingEmail(true);
    const res = await resendVerificationEmail();
    setResendingEmail(false);
    if (res.success) {
      setEmailSentNotice(true);
      setTimeout(() => setEmailSentNotice(false), 5000);
    }
  };

  // Build evaluated list with tracker info
  const evaluatedList = useMemo(() => {
    return scholarships.map((s) => {
      const evaluation = evaluations[s.id] || {
        scholarshipId: s.id,
        status: 'Can\'t tell - check official site' as const,
        group: 'almost_eligible' as const,
        matchPercentage: 0,
        isExpiredOrClosed: false,
        criteriaIncomplete: true,
        summaryReason: 'Profile or criteria review required.',
        criteriaChecks: [],
        missingRequirements: [],
        eligibleReasons: [],
        disqualificationReasons: [],
        reasons: [],
        disqualifications: [],
        matchedRulesCount: 0,
        totalApplicableRules: 0
      };

      const application = userDoc?.applications?.[s.id];
      const trackerStatus: ApplicationStatus = application?.status || 'Not Started';

      let daysRemaining: number | null = null;
      if (s.deadline) {
        const diff = new Date(s.deadline).getTime() - new Date().getTime();
        daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));
      }

      return {
        scholarship: s,
        evaluation,
        trackerStatus,
        daysRemaining
      };
    });
  }, [scholarships, evaluations, userDoc]);

  const eligibleSchemes = useMemo(() => evaluatedList.filter((i) => i.evaluation.group === 'eligible'), [evaluatedList]);
  const almostEligibleSchemes = useMemo(() => evaluatedList.filter((i) => i.evaluation.group === 'almost_eligible'), [evaluatedList]);
  const notEligibleSchemes = useMemo(() => evaluatedList.filter((i) => i.evaluation.group === 'not_eligible'), [evaluatedList]);

  const currentGroupList = useMemo(() => {
    if (activeTab === 'eligible') return eligibleSchemes;
    if (activeTab === 'almost_eligible') return almostEligibleSchemes;
    return notEligibleSchemes;
  }, [activeTab, eligibleSchemes, almostEligibleSchemes, notEligibleSchemes]);

  const filteredList = useMemo(() => {
    return currentGroupList
      .filter(({ scholarship, trackerStatus }) => {
        if (trackerFilter !== 'ALL' && trackerStatus !== trackerFilter) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = scholarship.name.toLowerCase().includes(q);
          const matchesProv = scholarship.provider.toLowerCase().includes(q);
          const descEn = getLocalizedText(scholarship.description, 'en').toLowerCase();
          const descLocal = getLocalizedText(scholarship.description, lang).toLowerCase();
          const matchesDesc = descEn.includes(q) || descLocal.includes(q);
          if (!matchesName && !matchesProv && !matchesDesc) return false;
        }

        if (filterType !== 'ALL') {
          const type = (scholarship.type || scholarship.provider).toLowerCase();
          if (!type.includes(filterType.toLowerCase())) return false;
        }

        if (filterState !== 'ALL') {
          if (filterState === 'WB') {
            if (scholarship.provider !== 'West Bengal' && !scholarship.structuredRules?.requiresWestBengalDomicile) {
              return false;
            }
          } else if (filterState === 'CENTRAL') {
            if (scholarship.provider !== 'Central') return false;
          }
        }

        if (filterLevel !== 'ALL') {
          const hasLevel = scholarship.level.some((l) => l.toLowerCase().includes(filterLevel.toLowerCase()));
          if (!hasLevel) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') {
          return (a.daysRemaining ?? 9999) - (b.daysRemaining ?? 9999);
        }
        if (sortBy === 'match') {
          return b.evaluation.matchPercentage - a.evaluation.matchPercentage;
        }
        return 0;
      });
  }, [currentGroupList, trackerFilter, searchQuery, filterType, filterState, filterLevel, sortBy, lang]);

  return (
    <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* FRAUD WARNING BANNER */}
        <div className="p-4 sm:p-5 rounded-2xl bg-warning-soft border border-warning-border flex items-start gap-3 shadow-card">
          <ShieldAlert className="w-6 h-6 text-warning-text shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs sm:text-sm font-extrabold text-warning-text uppercase tracking-wider">
              {t('dashboard.fraud_title')}
            </h3>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              <strong className="text-text">{t('dashboard.fraud_bold')}</strong> {t('dashboard.fraud_body')}
            </p>
          </div>
        </div>

        {/* EMAIL VERIFICATION BANNER */}
        {!isEmailVerified && (
          <div className="p-4 sm:p-5 rounded-2xl bg-danger-soft border border-danger-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-danger-text shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-danger-text text-sm">
                  {t('dashboard.email_pending', { email: user?.email || '' })}
                </p>
                <p className="text-xs text-danger-text opacity-90">
                  {t('dashboard.email_pending_sub')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendingEmail}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-action hover:bg-action-hover text-action-fg font-semibold text-xs transition-colors shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{resendingEmail ? t('email.sending') : t('email.resend')}</span>
            </button>
          </div>
        )}

        {emailSentNotice && (
          <div className="p-3.5 rounded-xl bg-success-soft border border-success-border text-success-text text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t('dashboard.email_sent_notice')}</span>
          </div>
        )}

        {/* Student Profile Header & Metrics */}
        <div className="bg-surface p-6 sm:p-8 rounded-3xl border border-border shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md bg-success-soft border border-success-border text-success-text text-xs font-bold uppercase tracking-wider">
                {t('dashboard.verified_badge')}
              </span>
              <span className="text-xs text-text-muted">•</span>
              <span className="text-xs text-text-muted">
                {userDoc?.domicileState || 'State not set'} • {userDoc?.category || 'Category not set'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
              {t('dashboard.greeting')}, {userDoc?.fullName || user?.name || 'Student'}
            </h1>
            <p className="text-xs sm:text-sm text-text-muted">
              {userDoc?.percentageOrCGPA && (userDoc?.annualIncome || userDoc?.incomeRange)
                ? t('dashboard.matching_summary', {
                    marks: formatNumber(Number(userDoc.percentageOrCGPA)),
                    income: formatNumber(userDoc.annualIncome || 0)
                  })
                : 'Complete your state, income, academic marks, and special criteria to get strict eligibility results.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/profile"
              className="px-4 py-2.5 rounded-xl border border-border-strong bg-surface hover:bg-surface-subtle text-xs sm:text-sm font-semibold text-text transition-colors"
            >
              {t('btn.edit_profile')}
            </Link>
            <Link
              to="/scholarships"
              className="px-4 py-2.5 rounded-xl bg-action hover:bg-action-hover text-action-fg text-xs sm:text-sm font-bold transition-colors shadow-card flex items-center gap-2"
            >
              <span>{t('dashboard.explore_all', { count: scholarships.length || 103 })}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 3 Result Metric Cards (Not eligible hidden behind its tab by default) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('eligible')}
            className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
              activeTab === 'eligible'
                ? 'bg-success-soft border-success-border ring-2 ring-success-border/30'
                : 'bg-surface border-border hover:border-border-strong'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-success-text">
                {t('dashboard.card_eligible')}
              </span>
              <CheckCircle2 className="w-5 h-5 text-success-text" />
            </div>
            <p className="text-3xl font-extrabold text-text mt-2 tabular-nums">
              {formatNumber(eligibleSchemes.length)}
            </p>
            <p className="text-xs text-text-muted mt-1">
              {t('dashboard.card_eligible_sub')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('almost_eligible')}
            className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
              activeTab === 'almost_eligible'
                ? 'bg-warning-soft border-warning-border ring-2 ring-warning-border/30'
                : 'bg-surface border-border hover:border-border-strong'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-warning-text">
                Check details
              </span>
              <AlertCircle className="w-5 h-5 text-warning-text" />
            </div>
            <p className="text-3xl font-extrabold text-text mt-2 tabular-nums">
              {formatNumber(almostEligibleSchemes.length)}
            </p>
            <p className="text-xs text-text-muted mt-1">
              Missing profile details or incomplete official criteria
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('not_eligible')}
            className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
              activeTab === 'not_eligible'
                ? 'bg-danger-soft border-danger-border ring-2 ring-danger-border/30'
                : 'bg-surface border-border hover:border-border-strong'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-danger-text">
                {t('dashboard.card_not')}
              </span>
              <XCircle className="w-5 h-5 text-danger-text" />
            </div>
            <p className="text-3xl font-extrabold text-text mt-2 tabular-nums">
              {formatNumber(notEligibleSchemes.length)}
            </p>
            <p className="text-xs text-text-muted mt-1">
              {t('dashboard.card_not_sub')}
            </p>
          </button>
        </div>

        {/* Application Tracker Status Filter Bar */}
        <div className="bg-surface p-4 rounded-2xl border border-border flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-text-muted mr-2 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            {t('dashboard.tracker_label')}
          </span>
          {(['ALL', 'Not Started', 'In Progress', 'Applied', 'Awarded', 'Rejected'] as const).map((st) => {
            const label =
              st === 'ALL'
                ? t('dashboard.tracker_all')
                : st === 'Not Started'
                ? t('status.not_started')
                : st === 'In Progress'
                ? t('status.in_progress')
                : st === 'Applied'
                ? t('status.applied')
                : st === 'Awarded'
                ? t('status.awarded')
                : t('status.rejected');

            return (
              <button
                key={st}
                type="button"
                onClick={() => setTrackerFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  trackerFilter === st
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-surface-subtle text-text-muted hover:text-text'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Search & Quick Filters */}
        <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-card space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('dashboard.search_placeholder')}
                className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-border-strong bg-surface text-text text-xs sm:text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs font-semibold text-text focus:ring-2 focus:ring-focus-ring"
              >
                <option value="ALL">{t('dashboard.filter_all_types')}</option>
                <option value="central">{t('dashboard.filter_central')}</option>
                <option value="state">{t('dashboard.filter_state')}</option>
                <option value="private">{t('dashboard.filter_private')}</option>
              </select>

              <select
                value={filterState}
                onChange={(e) => setFilterState(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs font-semibold text-text focus:ring-2 focus:ring-focus-ring"
              >
                <option value="ALL">{t('dashboard.filter_all_states')}</option>
                <option value="WB">West Bengal</option>
                <option value="CENTRAL">{t('dashboard.filter_all_india')}</option>
              </select>

              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs font-semibold text-text focus:ring-2 focus:ring-focus-ring"
              >
                <option value="ALL">{t('dashboard.filter_all_levels')}</option>
                <option value="UG">{t('opt.level.ug_short')}</option>
                <option value="PG">{t('opt.level.pg_short')}</option>
                <option value="school">{t('opt.level.school')}</option>
                <option value="diploma">{t('opt.level.diploma_short')}</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs font-semibold text-text focus:ring-2 focus:ring-focus-ring"
              >
                <option value="match">{t('dashboard.sort_match')}</option>
                <option value="deadline">{t('dashboard.sort_deadline')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Scheme List Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-text flex items-center gap-2">
            <span>
              {activeTab === 'eligible' && t('dashboard.list_eligible')}
              {activeTab === 'almost_eligible' && 'Check details'}
              {activeTab === 'not_eligible' && t('dashboard.list_not')}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border text-text-muted tabular-nums">
              {formatNumber(filteredList.length)}
            </span>
          </h2>
        </div>

        {/* Scholarships Grid */}
        {filteredList.length === 0 ? (
          <div className="bg-surface p-12 rounded-3xl border border-border text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-subtle text-text-muted mx-auto flex items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-text">
                {t('dashboard.empty_title')}
              </h3>
              <p className="text-xs text-text-muted max-w-md mx-auto">
                {t('dashboard.empty_sub')}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {activeTab === 'eligible' && almostEligibleSchemes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('almost_eligible')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-action hover:bg-action-hover text-action-fg text-xs font-bold cursor-pointer"
                >
                  <span>Check details ({formatNumber(almostEligibleSchemes.length)})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterType('ALL');
                  setFilterState('ALL');
                  setFilterLevel('ALL');
                  setTrackerFilter('ALL');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-subtle hover:bg-border text-xs font-semibold text-text cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('btn.reset_all')}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredList.map(({ scholarship, evaluation, trackerStatus, daysRemaining }) => {
              const descText =
                getLocalizedText(scholarship.description, lang) ||
                getLocalizedText(scholarship.eligibilityText, lang);
              const isWhyOpen = !!expandedWhyIds[scholarship.id];
              return (
                <div
                  key={scholarship.id}
                  className="bg-surface rounded-3xl border border-border p-5 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between space-y-4 min-w-0"
                >
                  {/* Header */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-1 rounded-lg bg-surface-subtle border border-border text-[11px] font-bold text-text-muted">
                          {scholarship.provider}
                        </span>
                        <StatusBadge
                          status={evaluation.isExpiredOrClosed ? 'CLOSED' : scholarship.status}
                          deadline={scholarship.deadline}
                          showDeadline={false}
                        />
                        {evaluation.criteriaIncomplete && !evaluation.isExpiredOrClosed && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning-soft text-warning-text border border-warning-border text-[10px] font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            Criteria incomplete
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {evaluation.group === 'eligible' && (
                          <span className="px-2 py-0.5 rounded-full bg-success-soft border border-success-border text-success-text text-[11px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            {formatNumber(evaluation.matchPercentage)}%
                          </span>
                        )}
                        {evaluation.group === 'almost_eligible' && (
                          <span className="px-2 py-0.5 rounded-full bg-warning-soft border border-warning-border text-warning-text text-[11px] font-bold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {formatNumber(evaluation.matchPercentage)}%
                          </span>
                        )}
                        {evaluation.group === 'not_eligible' && (
                          <span className="px-2 py-0.5 rounded-full bg-danger-soft border border-danger-border text-danger-text text-[11px] font-bold">
                            {t('match.not')}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/scholarships/${scholarship.id}`}
                      className="block font-bold text-text text-base hover:text-primary-text line-clamp-2 transition-colors"
                    >
                      {scholarship.name}
                    </Link>

                    <p className="text-xs text-text-muted line-clamp-2">
                      {descText}
                    </p>
                  </div>

                  {/* Key Details: Amount & Deadline (normal text color) */}
                  <div className="space-y-3 pt-3 border-t border-border text-xs">
                    <div className="flex items-center justify-between text-text font-medium">
                      <span className="flex items-center gap-1 text-text-muted">
                        <IndianRupee className="w-3.5 h-3.5" />
                        {t('dashboard.amount_label')}
                      </span>
                      <span className="font-bold text-text truncate max-w-[170px]">
                        {scholarship.amount || t('dashboard.as_per_norms')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-text font-medium">
                      <span className="flex items-center gap-1 text-text-muted">
                        <Clock className="w-3.5 h-3.5" />
                        {t('dashboard.deadline_label')}
                      </span>
                      <span className="font-semibold text-text tabular-nums">
                        {scholarship.deadline
                          ? daysRemaining !== null && daysRemaining > 0
                            ? t('dashboard.days_left', { days: daysRemaining, date: formatDate(scholarship.deadline) })
                            : formatDate(scholarship.deadline)
                          : t('dashboard.check_portal')}
                      </span>
                    </div>

                    {/* Summary Reason Box + Expandable "Why?" */}
                    <div
                      className={`p-2.5 rounded-xl text-[11px] border ${
                        evaluation.group === 'eligible'
                          ? 'bg-success-soft text-success-text border-success-border'
                          : evaluation.group === 'almost_eligible'
                          ? 'bg-warning-soft text-warning-text border-warning-border'
                          : 'bg-danger-soft text-danger-text border-danger-border'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <strong>{t('dashboard.reason_label')}</strong> {evaluation.summaryReason}
                        </div>
                        {evaluation.criteriaChecks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleWhy(scholarship.id)}
                            aria-expanded={isWhyOpen}
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-surface text-text border border-border text-[10px] font-bold shrink-0 cursor-pointer"
                          >
                            <span>Why?</span>
                            {isWhyOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        )}
                      </div>

                      {isWhyOpen && evaluation.criteriaChecks.length > 0 && (
                        <ul className="mt-2 pt-2 border-t border-border/50 space-y-1.5 text-[11px] text-text bg-surface rounded-lg p-2">
                          {evaluation.criteriaChecks.map((chk) => (
                            <li key={chk.key} className="flex items-start gap-1.5">
                              {chk.outcome === 'PASS' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-success-text shrink-0 mt-0.5" />
                              ) : chk.outcome === 'FAIL' ? (
                                <XCircle className="w-3.5 h-3.5 text-danger-text shrink-0 mt-0.5" />
                              ) : (
                                <HelpCircle className="w-3.5 h-3.5 text-warning-text shrink-0 mt-0.5" />
                              )}
                              <div className="min-w-0">
                                <span className="font-semibold">{chk.label}:</span>{' '}
                                <span className="text-text-muted">{chk.studentValue} (Req: {chk.requiredValue})</span>
                                <div className="text-text-muted">{chk.reason}</div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {evaluation.missingRequirements.length > 0 && (
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-surface-subtle border border-border text-[11px]">
                        <span className="text-text-muted truncate">
                          Missing: {evaluation.missingRequirements.slice(0, 2).join(', ')}
                        </span>
                        <Link to="/profile" className="font-bold text-primary-text hover:underline shrink-0">
                          Complete profile
                        </Link>
                      </div>
                    )}

                    {/* Application Tracker Selector */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-bold text-text-muted">{t('dashboard.tracker_status')}</span>
                      <select
                        value={trackerStatus}
                        onChange={(e) => updateApplicationStatus(scholarship.id, e.target.value as ApplicationStatus)}
                        className="px-2 py-1 rounded-lg border border-border-strong bg-surface text-[11px] font-semibold text-text cursor-pointer"
                      >
                        <option value="Not Started">{t('status.not_started')}</option>
                        <option value="In Progress">{t('status.in_progress')}</option>
                        <option value="Applied">{t('status.applied')}</option>
                        <option value="Awarded">{t('status.awarded')}</option>
                        <option value="Rejected">{t('status.rejected')}</option>
                      </select>
                    </div>
                  </div>

                  {/* Footer Action Buttons */}
                  <div className="pt-3 border-t border-border flex items-center gap-2">
                    <a
                      href={scholarship.applyLink || scholarship.portalUrl || 'https://scholarships.gov.in'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-action hover:bg-action-hover text-action-fg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-card"
                    >
                      <span>{t('btn.apply_official')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <Link
                      to={`/scholarships/${scholarship.id}`}
                      className="min-h-[38px] py-2 px-3 rounded-xl border border-border-strong hover:bg-surface-subtle text-xs font-semibold text-text transition-colors flex items-center justify-center"
                    >
                      {t('btn.details')}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
