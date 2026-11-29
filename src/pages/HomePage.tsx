import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Award,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Clock,
  AlertCircle,
  XCircle,
  Wrench,
  Calendar
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatDate, formatNumber } from '../services/i18n';
import { evaluateEligibility } from '../services/matcher';
import { StatusBadge } from '../components/StatusBadge';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import type { Scholarship } from '../types';

interface FeaturedSchemeSpec {
  id: string;
  fallbackName: string;
  typeLabelKey: 'home.type_central' | 'home.type_state' | 'home.type_private';
  levelSummary: string;
  amountSummary: { en: string; hi: string; bn: string };
  fallbackDeadline: string;
  badgeMode: 'open' | 'closing_soon';
}

const FEATURED_SCHEME_SPECS: FeaturedSchemeSpec[] = [
  {
    id: 'pvt-adobe-wit',
    fallbackName: 'Adobe India Women-in-Technology (WIT) Scholarship',
    typeLabelKey: 'home.type_private',
    levelSummary: 'UG / PG',
    amountSummary: {
      en: 'Full tuition + ₹1,00,000 laptop grant',
      hi: 'पूर्ण ट्यूशन शुल्क + ₹1,00,000 लैपटॉप अनुदान',
      bn: 'সম্পূর্ণ টিউশন ফি + ₹1,00,000 ল্যাপটপ অনুদান'
    },
    fallbackDeadline: '2026-11-25',
    badgeMode: 'closing_soon'
  },
  {
    id: 'pvt-dr-reddy-sashakt',
    fallbackName: "Dr. Reddy's Foundation Sashakt Scholarship for Young Women",
    typeLabelKey: 'home.type_private',
    levelSummary: 'UG',
    amountSummary: {
      en: '₹80,000 per year for 3 years',
      hi: '3 वर्षों तक ₹80,000 प्रति वर्ष',
      bn: '3 বছরের জন্য প্রতি বছর ₹80,000'
    },
    fallbackDeadline: '2026-11-30',
    badgeMode: 'closing_soon'
  },
  {
    id: 'cen-begum-hazrat-mahal',
    fallbackName: 'Begum Hazrat Mahal National Scholarship for Minority Girls',
    typeLabelKey: 'home.type_central',
    levelSummary: 'School',
    amountSummary: {
      en: '₹5,000–₹6,000 per year',
      hi: '₹5,000–₹6,000 प्रति वर्ष',
      bn: 'প্রতি বছর ₹5,000–₹6,000'
    },
    fallbackDeadline: '2026-12-15',
    badgeMode: 'open'
  },
  {
    id: 'cen-nsp-prematric-minorities',
    fallbackName: 'Pre-Matric Scholarship for Minorities (NSP)',
    typeLabelKey: 'home.type_central',
    levelSummary: 'School',
    amountSummary: {
      en: '₹4,000 per year',
      hi: '₹4,000 प्रति वर्ष',
      bn: 'প্রতি বছর ₹4,000'
    },
    fallbackDeadline: '2026-12-15',
    badgeMode: 'open'
  },
  {
    id: 'wb-taruner-swapno',
    fallbackName: 'Taruner Swapno (WB Tablet / Smartphone Grant for Class 12)',
    typeLabelKey: 'home.type_state',
    levelSummary: 'School',
    amountSummary: {
      en: '₹10,000',
      hi: '₹10,000 एकमुश्त अनुदान',
      bn: '₹10,000 এককালীন অনুদান'
    },
    fallbackDeadline: '2026-11-30',
    badgeMode: 'open'
  },
  {
    id: 'cen-pm-usp-csss',
    fallbackName: 'Central Sector Scheme of Scholarships for College & University Students (PM-USP)',
    typeLabelKey: 'home.type_central',
    levelSummary: 'UG / PG',
    amountSummary: {
      en: '₹12,000 per year for UG',
      hi: 'UG के लिए ₹12,000 प्रति वर्ष',
      bn: 'UG-র জন্য প্রতি বছর ₹12,000'
    },
    fallbackDeadline: '2026-12-15',
    badgeMode: 'open'
  }
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { scholarships, profile, isAuthenticated, evaluations } = useApp();
  const { lang, t } = useI18n();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>('.reveal-up'));
    if (targets.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('reveal-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    if (selectedLevel !== 'ALL') {
      params.set('level', selectedLevel);
    }
    if (selectedType !== 'ALL') {
      params.set('provider', selectedType);
    }
    const qs = params.toString();
    navigate(qs ? `/scholarships?${qs}` : '/scholarships');
  };

  const featuredCards = useMemo(() => {
    const byId = new Map<string, Scholarship>();
    scholarships.forEach((s) => byId.set(s.id, s));
    return FEATURED_SCHEME_SPECS.map((spec) => {
      const record = byId.get(spec.id);
      return {
        spec,
        record,
        id: spec.id,
        name: record?.name || spec.fallbackName,
        deadline: record?.deadline || spec.fallbackDeadline,
        status: record?.status || 'OPEN'
      };
    });
  }, [scholarships]);

  const hasLiveProfile = Boolean(isAuthenticated && profile?.personal?.name?.trim());

  const groupCounts = useMemo(() => {
    if (!hasLiveProfile || scholarships.length === 0) {
      return {
        eligible: 24,
        almost: 18,
        notEligible: 61,
        total: scholarships.length || 103
      };
    }
    let eligible = 0;
    let almost = 0;
    let notEligible = 0;

    scholarships.forEach((s) => {
      const ev = evaluations[s.id] || evaluateEligibility(s, profile, lang);
      if (ev.group === 'eligible') eligible += 1;
      else if (ev.group === 'almost_eligible') almost += 1;
      else notEligible += 1;
    });

    return {
      eligible,
      almost,
      notEligible,
      total: scholarships.length
    };
  }, [hasLiveProfile, scholarships, evaluations, profile, lang]);

  const totalCount = scholarships.length || 103;
  const isCatalogLoading = scholarships.length === 0;
  const isEnglish = lang === 'en';

  const faqs = [
    { q: t('home.faq1_q'), a: t('home.faq1_a') },
    { q: t('home.faq2_q'), a: t('home.faq2_a') },
    { q: t('home.faq3_q'), a: t('home.faq3_a') }
  ];

  const trustItems = [
    { icon: Award, label: t('home.trust_schemes') },
    { icon: CheckCircle2, label: t('home.trust_free') },
    { icon: ExternalLink, label: t('home.trust_official') },
    { icon: ShieldCheck, label: t('home.trust_private') }
  ];

  return (
    <div ref={rootRef} className="w-full max-w-full overflow-x-clip">
      {/* ================================================================
          SECTION 1: HERO
         ================================================================ */}
      <section
        aria-labelledby="hero-heading"
        className="border-b border-border bg-background"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-24">
          <div className="max-w-4xl mx-auto text-center space-y-6 min-w-0">
            {/* Hero small kicker label (Gold #EDBB4A in Dark mode; Stone in Light mode) */}
            <div className="flex justify-center">
              <span
                className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-hero-kicker-bg text-hero-kicker-fg border border-hero-kicker-border ${
                  isEnglish ? 'uppercase tracking-wider' : ''
                }`}
              >
                {t('home.pill_badge')}
              </span>
            </div>

            <h1
              id="hero-heading"
              className={`text-3xl sm:text-5xl lg:text-6xl font-bold text-text tracking-tight text-balance break-words ${
                isEnglish ? 'leading-[1.15]' : 'leading-[1.3]'
              }`}
            >
              {t('home.hero_title_lead')}{' '}
              <span className="text-heading-accent">{t('home.hero_title_accent')}</span>
            </h1>

            <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto break-words">
              {t('home.hero_sub')}
            </p>

            {/* Interactive Search Bar with Level + Type filters */}
            <form
              onSubmit={handleSearchSubmit}
              className="w-full max-w-4xl mx-auto pt-2"
              role="search"
              aria-label={t('btn.search')}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-surface border border-border-strong shadow-card">
                {/* Query Input */}
                <div className="md:col-span-5 flex items-center gap-2.5 px-3 rounded-xl bg-background border border-border focus-within:border-border-strong focus-within:ring-2 focus-within:ring-focus-ring min-w-0">
                  <Search className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                  <label htmlFor="hero-search-query" className="sr-only">
                    {t('home.search_placeholder')}
                  </label>
                  <input
                    id="hero-search-query"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('home.search_placeholder')}
                    className="w-full min-w-0 min-h-[44px] py-2 bg-transparent text-base text-text placeholder:text-text-muted focus:outline-hidden"
                  />
                </div>

                {/* Level Select */}
                <div className="md:col-span-3 min-w-0">
                  <label htmlFor="hero-filter-level" className="sr-only">
                    {t('home.filter_level_label')}
                  </label>
                  <select
                    id="hero-filter-level"
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    aria-label={t('home.filter_level_label')}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-background border border-border text-sm sm:text-base font-medium text-text focus:outline-hidden focus:ring-2 focus:ring-focus-ring cursor-pointer"
                  >
                    <option value="ALL">
                      {t('home.filter_level_label')}: {t('home.filter_level_all')}
                    </option>
                    <option value="school">{t('home.level_school')}</option>
                    <option value="UG">{t('home.level_ug')}</option>
                    <option value="PG">{t('home.level_pg')}</option>
                    <option value="diploma">{t('home.level_diploma')}</option>
                    <option value="research">{t('home.level_research')}</option>
                  </select>
                </div>

                {/* Type Select */}
                <div className="md:col-span-2 min-w-0">
                  <label htmlFor="hero-filter-type" className="sr-only">
                    {t('home.filter_type_label')}
                  </label>
                  <select
                    id="hero-filter-type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    aria-label={t('home.filter_type_label')}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-background border border-border text-sm sm:text-base font-medium text-text focus:outline-hidden focus:ring-2 focus:ring-focus-ring cursor-pointer"
                  >
                    <option value="ALL">
                      {t('home.filter_type_label')}: {t('home.filter_type_all')}
                    </option>
                    <option value="Central">{t('home.type_central')}</option>
                    <option value="West Bengal">{t('home.type_state')}</option>
                    <option value="Private">{t('home.type_private')}</option>
                  </select>
                </div>

                {/* Search Button (Gold #EDBB4A in Dark; Coral #F95C4B in Light) */}
                <div className="md:col-span-2 min-w-0">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] md:min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-base bg-hero-search hover:bg-hero-search-hover text-hero-search-fg shadow-card transition-colors cursor-pointer active:scale-[0.99] whitespace-nowrap"
                  >
                    {t('btn.search')}
                  </button>
                </div>
              </div>
            </form>

            {/* Primary / Secondary Action Links */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <Link
                to={isAuthenticated ? '/dashboard' : '/signup'}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-base bg-primary hover:bg-primary-hover text-primary-foreground shadow-card transition-colors text-center"
              >
                <span>{isAuthenticated ? t('home.go_dashboard') : t('home.get_started')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/scholarships"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-base bg-surface hover:bg-surface-subtle text-text border border-border-strong transition-colors text-center"
              >
                <span>{t('home.browse_all', { count: formatNumber(totalCount) })}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2: TRUST ROW
         ================================================================ */}
      <section aria-label="Trust commitments" className="border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {trustItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-background border border-border min-w-0"
                >
                  <span className="w-9 h-9 rounded-lg bg-surface-subtle border border-border text-text flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary-text" aria-hidden="true" />
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-text break-words min-w-0">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3: MATCHED FOR YOU (6 Cards, Two Rows of Three)
         ================================================================ */}
      <section
        aria-labelledby="matched-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 reveal-up"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5 min-w-0 max-w-2xl">
            <h2
              id="matched-heading"
              className="text-2xl sm:text-3xl font-bold text-text tracking-tight break-words"
            >
              {t('home.matched_title')}
            </h2>
            <p className="text-base text-text-muted break-words">{t('home.matched_sub')}</p>
          </div>
          <Link
            to="/scholarships"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-primary-text hover:underline shrink-0 self-start sm:self-auto"
          >
            <span>{t('btn.view_all')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        {isCatalogLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-surface border border-border p-6 animate-pulse space-y-4"
              >
                <div className="h-4 w-28 rounded bg-surface-subtle" />
                <div className="h-6 w-full rounded bg-surface-subtle" />
                <div className="h-4 w-2/3 rounded bg-surface-subtle" />
                <div className="h-11 w-full rounded-xl bg-surface-subtle mt-auto" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredCards.map(({ spec, id, name, deadline, status }) => {
              const typeLabel = t(spec.typeLabelKey);
              const amountLine = spec.amountSummary[lang] || spec.amountSummary.en;
              return (
                <article
                  key={id}
                  className="flex flex-col justify-between h-full p-6 rounded-2xl bg-surface border border-border shadow-card hover:border-border-strong hover:shadow-elevated transition-all min-w-0"
                >
                  <div className="space-y-3.5 min-w-0">
                    {/* Top Meta + Status Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-text-muted">
                        {typeLabel} · {spec.levelSummary}
                      </span>
                      <StatusBadge
                        status={status}
                        deadline={deadline}
                        displayMode={spec.badgeMode}
                        showDeadline={false}
                      />
                    </div>

                    {/* Scheme Name */}
                    <h3 className="text-lg font-bold text-text break-words leading-snug">
                      {name}
                    </h3>

                    {/* Amount & Deadline */}
                    <div className="space-y-1.5 pt-1 text-sm text-text-muted">
                      <p className="font-semibold text-text break-words">{amountLine}</p>
                      <p className="flex items-center gap-1.5 text-xs sm:text-sm tabular-nums">
                        <Calendar className="w-4 h-4 shrink-0 text-text-muted" aria-hidden="true" />
                        <span>
                          {t('home.card_deadline')}: {formatDate(deadline)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Action: Apply now button */}
                  <div className="pt-5 mt-5 border-t border-border">
                    <Link
                      to={`/scholarships/${id}`}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm sm:text-base bg-apply-bg hover:bg-apply-hover text-apply-fg transition-colors"
                    >
                      <span>{t('btn.apply_now')}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================
          SECTION 4: THREE ELIGIBILITY GROUPS
         ================================================================ */}
      <section
        aria-labelledby="groups-heading"
        className="border-y border-border bg-surface reveal-up"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl min-w-0">
              <h2
                id="groups-heading"
                className="text-2xl sm:text-3xl font-bold text-text tracking-tight break-words"
              >
                {t('home.groups_title')}
              </h2>
              <p className="text-base text-text-muted break-words">{t('home.groups_sub')}</p>
            </div>
            <p className="text-sm font-medium text-text-muted">
              {hasLiveProfile
                ? t('home.groups_live_note', { total: formatNumber(groupCounts.total) })
                : t('home.groups_preview_note')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Group 1: Eligible */}
            <Link
              to="/scholarships?status=eligible"
              className="flex flex-col justify-between h-full p-6 rounded-2xl bg-background border border-border hover:border-border-strong transition-colors space-y-4 min-w-0 group"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-success-soft text-success-text border border-success-border">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('home.group_eligible_title')}</span>
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-text">
                  {formatNumber(groupCounts.eligible)}{' '}
                  <span className="text-sm font-sans font-medium text-text-muted">
                    {t('home.schemes_unit')}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-text-muted break-words">
                  {t('home.group_eligible_desc')}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-text group-hover:underline pt-2">
                <span>{t('btn.view_all')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </span>
            </Link>

            {/* Group 2: Almost Eligible */}
            <Link
              to="/scholarships?status=almost_eligible"
              className="flex flex-col justify-between h-full p-6 rounded-2xl bg-background border border-border hover:border-border-strong transition-colors space-y-4 min-w-0 group"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-warning-soft text-warning-text border border-warning-border">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('home.group_almost_title')}</span>
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-text">
                  {formatNumber(groupCounts.almost)}{' '}
                  <span className="text-sm font-sans font-medium text-text-muted">
                    {t('home.schemes_unit')}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-text-muted break-words">
                  {t('home.group_almost_desc')}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-text group-hover:underline pt-2">
                <span>{t('btn.view_all')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </span>
            </Link>

            {/* Group 3: Not Eligible */}
            <Link
              to="/scholarships?status=not_eligible"
              className="flex flex-col justify-between h-full p-6 rounded-2xl bg-background border border-border hover:border-border-strong transition-colors space-y-4 min-w-0 group"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-danger-soft text-danger-text border border-danger-border">
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('home.group_not_title')}</span>
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-text">
                  {formatNumber(groupCounts.notEligible)}{' '}
                  <span className="text-sm font-sans font-medium text-text-muted">
                    {t('home.schemes_unit')}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-text-muted break-words">
                  {t('home.group_not_desc')}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-text group-hover:underline pt-2">
                <span>{t('btn.view_all')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 5: APPLICATION STATUS TRACKER EXAMPLES
         ================================================================ */}
      <section
        aria-labelledby="tracker-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 reveal-up"
      >
        <div className="max-w-2xl space-y-1.5 min-w-0">
          <h2
            id="tracker-heading"
            className="text-2xl sm:text-3xl font-bold text-text tracking-tight break-words"
          >
            {t('home.tracker_title')}
          </h2>
          <p className="text-base text-text-muted break-words">{t('home.tracker_sub')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Example 1: Approved Status Card */}
          <article className="flex flex-col justify-between p-6 rounded-2xl bg-surface border border-border shadow-card space-y-5 min-w-0">
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('home.type_central')} · {t('home.level_school')}
                </span>
                <StatusBadge status="OPEN" displayMode="approved" size="md" />
              </div>

              <h3 className="text-xl font-bold text-text break-words">
                Pre-Matric Scholarship for Minorities (NSP)
              </h3>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-background border border-border min-w-0">
                  <dt className="text-xs font-medium text-text-muted">
                    {t('home.tracker_ref_label')}
                  </dt>
                  <dd className="font-mono text-sm font-bold text-text mt-0.5 tabular-nums">
                    #NSP-2026-84192
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-background border border-border min-w-0">
                  <dt className="text-xs font-medium text-text-muted">
                    {t('home.tracker_award_label')}
                  </dt>
                  <dd className="text-sm font-bold text-text mt-0.5 tabular-nums">
                    ₹4,000 / year
                  </dd>
                </div>
              </dl>
            </div>

            <div className="p-3.5 rounded-xl bg-success-soft border border-success-border text-sm text-success-text flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <span className="font-bold mr-1">{t('home.tracker_next_label')}:</span>
                <span className="break-words">{t('home.tracker_approved_next')}</span>
              </div>
            </div>
          </article>

          {/* Example 2: Rejected Status Card + Fix & Reapply CTA */}
          <article className="flex flex-col justify-between p-6 rounded-2xl bg-surface border border-border shadow-card space-y-5 min-w-0">
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('home.type_state')} · {t('home.level_ug')}
                </span>
                <StatusBadge status="CLOSED" displayMode="rejected" size="md" />
              </div>

              <h3 className="text-xl font-bold text-text break-words">
                {t('home.tracker_rejected_heading')}
              </h3>

              <div className="p-4 rounded-xl bg-danger-soft border border-danger-border space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-danger-text">
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('home.tracker_rejected_reason')}</span>
                </div>
                <p className="text-sm text-danger-text/95 break-words">
                  {t('home.tracker_rejected_note')}
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                to="/documents"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm sm:text-base bg-apply-bg hover:bg-apply-hover text-apply-fg transition-colors"
              >
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('home.tracker_fix_reapply')}</span>
              </Link>
            </div>
          </article>
        </div>

        {/* Example 3: Closing in 3 days Warning Alert */}
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-2xl bg-warning-soft border border-warning-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <Clock className="w-5 h-5 text-warning-text shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 min-w-0">
              <div className="text-sm sm:text-base font-bold text-warning-text">
                {t('home.tracker_warning_title')}
              </div>
              <p className="text-sm text-warning-text break-words">
                {t('home.tracker_warning_body')}
              </p>
            </div>
          </div>
          <Link
            to="/scholarships/pvt-adobe-wit"
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-surface text-text border border-border-strong hover:bg-surface-subtle transition-colors shrink-0"
          >
            <span>{t('home.tracker_warning_cta')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ================================================================
          SECTION 6: FAQ ACCORDION (3 Items)
         ================================================================ */}
      <section
        aria-labelledby="faq-heading"
        className="border-t border-border bg-surface reveal-up"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
          <div className="text-center space-y-1.5">
            <h2
              id="faq-heading"
              className="text-2xl sm:text-3xl font-bold text-text tracking-tight break-words"
            >
              {t('home.faq_title')}
            </h2>
            <p className="text-base text-text-muted break-words">{t('home.faq_sub')}</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className="bg-background rounded-2xl border border-border overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full min-h-[56px] flex items-center justify-between gap-3 p-4 sm:p-5 text-left font-bold text-base text-text cursor-pointer hover:bg-surface-subtle/60 transition-colors"
                  >
                    <span className="break-words min-w-0">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-text-muted shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-5 sm:px-5 text-base text-text-muted border-t border-border pt-3.5 break-words">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 7: DISCLAIMER STRIP
         ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <DisclaimerBanner />
      </section>
    </div>
  );
};
