import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  SlidersHorizontal,
  LayoutGrid,
  Table as TableIcon,
  X,
  RotateCcw,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EducationLevel, CategoryType, SearchQuerySource, EligibilityGroup } from '../types';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { StatusBadge } from '../components/StatusBadge';
import { MatchResultBadge } from '../components/MatchResultBadge';
import { evaluateEligibility, normalizeScholarshipCriteria } from '../services/matcher';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { useI18n } from '../context/LanguageContext';
import { formatNumber, formatDate, getLocalizedText } from '../services/i18n';
import { classifyQueryCategories, logScholarshipSearchQuery } from '../services/searchAnalyticsService';

type SortOption = 'eligible-first' | 'deadline-asc' | 'deadline-desc' | 'amount-desc' | 'name-asc' | 'provider';

function parseScholarshipAmount(amtStr?: string): number {
  if (!amtStr) return 0;
  const digits = amtStr.replace(/,/g, '').match(/\d+/g);
  if (digits && digits.length > 0) {
    return parseInt(digits[0], 10);
  }
  return 0;
}

export const ScholarshipsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { scholarships, profile, evaluations } = useApp();
  const { lang, t } = useI18n();

  const initialStatusParam = searchParams.get('status');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  // Three tabs ("eligible" | "almost_eligible" | "not_eligible") + optional "ALL" via dropdown
  const [selectedEligibility, setSelectedEligibility] = useState<string>(initialStatusParam || 'eligible');
  const userPickedTabRef = useRef<boolean>(!!initialStatusParam);

  const [selectedProvider, setSelectedProvider] = useState<string>(searchParams.get('provider') || 'ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>(searchParams.get('level') || 'ALL');
  const [selectedAmount, setSelectedAmount] = useState<string>(searchParams.get('amount') || 'ALL');
  const [selectedState, setSelectedState] = useState<string>(searchParams.get('state') || 'ALL');
  const [openNowOnly, setOpenNowOnly] = useState<boolean>(searchParams.get('openNow') === 'true');
  const [forGirlsOnly, setForGirlsOnly] = useState<boolean>(searchParams.get('forGirls') === 'true');
  const [forDisabilityOnly, setForDisabilityOnly] = useState<boolean>(searchParams.get('disability') === 'true');
  const [westBengalOnly, setWestBengalOnly] = useState<boolean>(searchParams.get('wbOnly') === 'true');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'ALL');

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('eligible-first');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
    const st = searchParams.get('status');
    if (st) {
      setSelectedEligibility(st);
      userPickedTabRef.current = true;
    }
    const prov = searchParams.get('provider');
    if (prov) setSelectedProvider(prov);
    const lvl = searchParams.get('level');
    if (lvl) setSelectedLevel(lvl);
    const amt = searchParams.get('amount');
    if (amt) setSelectedAmount(amt);
    const state = searchParams.get('state');
    if (state) setSelectedState(state);
    if (searchParams.get('forGirls') === 'true') setForGirlsOnly(true);
    if (searchParams.get('disability') === 'true') setForDisabilityOnly(true);
    if (searchParams.get('wbOnly') === 'true') setWestBengalOnly(true);
    const cat = searchParams.get('category');
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  const activeFiltersCount = [
    selectedProvider !== 'ALL',
    selectedLevel !== 'ALL',
    selectedAmount !== 'ALL',
    selectedState !== 'ALL',
    openNowOnly,
    forGirlsOnly,
    forDisabilityOnly,
    westBengalOnly,
    selectedCategory !== 'ALL'
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setSelectedProvider('ALL');
    setSelectedLevel('ALL');
    setSelectedAmount('ALL');
    setSelectedState('ALL');
    setOpenNowOnly(false);
    setForGirlsOnly(false);
    setForDisabilityOnly(false);
    setWestBengalOnly(false);
    setSelectedCategory('ALL');
    setSearchQuery('');
    setSearchParams({});
  };

  // Base filtered scholarships (before Eligibility Tier split) so tab counts match active filters
  const baseFilteredScholarships = useMemo(() => {
    return scholarships.filter((item) => {
      const criteria = normalizeScholarshipCriteria(item);

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const eligEn = getLocalizedText(item.eligibilityText, 'en').toLowerCase();
        const eligLocal = getLocalizedText(item.eligibilityText, lang).toLowerCase();
        const descEn = getLocalizedText(item.description, 'en').toLowerCase();
        const descLocal = getLocalizedText(item.description, lang).toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesElig = eligEn.includes(query) || eligLocal.includes(query);
        const matchesProvider = item.provider.toLowerCase().includes(query);
        const matchesDesc = descEn.includes(query) || descLocal.includes(query);
        if (!matchesName && !matchesElig && !matchesProvider && !matchesDesc) {
          return false;
        }
      }

      if (selectedProvider !== 'ALL' && item.provider !== selectedProvider) {
        return false;
      }

      if (selectedLevel !== 'ALL' && !criteria.levels.includes(selectedLevel as EducationLevel) && !item.level.includes(selectedLevel as EducationLevel)) {
        return false;
      }

      if (selectedAmount !== 'ALL') {
        const val = parseScholarshipAmount(item.amount);
        if (selectedAmount === 'above-50k' && val < 50000) return false;
        if (selectedAmount === '25k-50k' && (val < 25000 || val >= 50000)) return false;
        if (selectedAmount === 'under-25k' && (val === 0 || val >= 25000)) return false;
      }

      if (selectedState !== 'ALL') {
        if (selectedState === 'West Bengal') {
          const isWB =
            criteria.states === 'all' ||
            criteria.states.some((s) => s.toLowerCase() === 'west bengal') ||
            item.provider === 'West Bengal';
          if (!isWB) return false;
        }
      }

      if (openNowOnly && item.status !== 'OPEN') {
        return false;
      }

      if (forGirlsOnly) {
        const eligEn = getLocalizedText(item.eligibilityText, 'en');
        const textMentionsGirls = /girls?|women|female|kanyashree|pragati/i.test(item.name + ' ' + eligEn);
        const isGirls = criteria.genders.includes('female') || textMentionsGirls;
        if (!isGirls) return false;
      }

      if (forDisabilityOnly) {
        const eligEn = getLocalizedText(item.eligibilityText, 'en');
        const textDisability = /disabilit|pwd|specially-abled|handicapped/i.test(item.name + ' ' + eligEn);
        if (!criteria.requiresDisability && !textDisability) return false;
      }

      if (westBengalOnly) {
        const reqWB =
          (criteria.states !== 'all' && criteria.states.some((s) => s.toLowerCase() === 'west bengal')) ||
          item.structuredRules?.requiresWestBengalDomicile ||
          item.provider === 'West Bengal';
        if (!reqWB) return false;
      }

      if (selectedCategory !== 'ALL') {
        if (selectedCategory === 'minority') {
          if (criteria.minorityCommunities.length === 0 && !criteria.categories.includes('minority')) {
            return false;
          }
        } else if (criteria.categories.length > 0 && !criteria.categories.includes(selectedCategory as CategoryType)) {
          return false;
        }
      }

      return true;
    });
  }, [
    scholarships,
    lang,
    searchQuery,
    selectedProvider,
    selectedLevel,
    selectedAmount,
    selectedState,
    openNowOnly,
    forGirlsOnly,
    forDisabilityOnly,
    westBengalOnly,
    selectedCategory
  ]);

  const tabCounts = useMemo(() => {
    const counts: Record<EligibilityGroup, number> = {
      eligible: 0,
      almost_eligible: 0,
      not_eligible: 0
    };
    baseFilteredScholarships.forEach((item) => {
      const ev = evaluations[item.id] || evaluateEligibility(item, profile, lang);
      counts[ev.group] += 1;
    });
    return counts;
  }, [baseFilteredScholarships, evaluations, profile, lang]);

  // Keep 'Not eligible' hidden behind its tab by default; auto-switch from empty 'eligible' to 'almost_eligible' only before manual selection
  useEffect(() => {
    if (!userPickedTabRef.current && selectedEligibility === 'eligible' && tabCounts.eligible === 0 && tabCounts.almost_eligible > 0) {
      setSelectedEligibility('almost_eligible');
    }
  }, [tabCounts.eligible, tabCounts.almost_eligible, selectedEligibility]);

  const filteredScholarships = useMemo(() => {
    return baseFilteredScholarships
      .filter((item) => {
        if (selectedEligibility === 'ALL') return true;
        const evaluation = evaluations[item.id] || evaluateEligibility(item, profile, lang);
        return evaluation.group === selectedEligibility;
      })
      .sort((a, b) => {
        if (sortBy === 'eligible-first') {
          const evalA = evaluations[a.id] || evaluateEligibility(a, profile, lang);
          const evalB = evaluations[b.id] || evaluateEligibility(b, profile, lang);
          const groupOrder: Record<string, number> = { eligible: 0, almost_eligible: 1, not_eligible: 2 };
          const orderA = groupOrder[evalA.group] ?? 3;
          const orderB = groupOrder[evalB.group] ?? 3;
          if (orderA !== orderB) return orderA - orderB;
          if (evalB.matchPercentage !== evalA.matchPercentage) {
            return evalB.matchPercentage - evalA.matchPercentage;
          }
          return a.name.localeCompare(b.name);
        }

        if (sortBy === 'amount-desc') {
          const amtA = parseScholarshipAmount(a.amount);
          const amtB = parseScholarshipAmount(b.amount);
          if (amtB !== amtA) return amtB - amtA;
          return a.name.localeCompare(b.name);
        }

        if (sortBy === 'deadline-asc') {
          if (a.status === 'OPEN' && b.status !== 'OPEN') return -1;
          if (a.status !== 'OPEN' && b.status === 'OPEN') return 1;
          if (a.deadline && b.deadline) {
            return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          }
          if (a.deadline) return -1;
          if (b.deadline) return 1;
          return a.name.localeCompare(b.name);
        }

        if (sortBy === 'deadline-desc') {
          if (a.deadline && b.deadline) {
            return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
          }
          if (a.deadline) return -1;
          if (b.deadline) return 1;
          return a.name.localeCompare(b.name);
        }

        if (sortBy === 'name-asc') {
          return a.name.localeCompare(b.name);
        }

        if (sortBy === 'provider') {
          return a.provider.localeCompare(b.provider);
        }

        return 0;
      });
  }, [baseFilteredScholarships, selectedEligibility, evaluations, profile, lang, sortBy]);

  const handleSelectEligibilityTab = (val: string) => {
    userPickedTabRef.current = true;
    setSelectedEligibility(val);
  };

  const lastLoggedSignatureRef = useRef<string>('');
  const hadInitialCategoryParamRef = useRef<boolean>(
    Boolean(
      searchParams.get('provider') ||
        searchParams.get('level') ||
        searchParams.get('category') ||
        searchParams.get('forGirls') === 'true' ||
        searchParams.get('disability') === 'true' ||
        searchParams.get('wbOnly') === 'true'
    )
  );

  useEffect(() => {
    if (scholarships.length === 0) return;

    const trimmedQuery = searchQuery.trim();
    const hasCategoryFilter =
      selectedProvider !== 'ALL' ||
      selectedLevel !== 'ALL' ||
      selectedCategory !== 'ALL' ||
      forGirlsOnly ||
      forDisabilityOnly ||
      westBengalOnly ||
      selectedState !== 'ALL' ||
      selectedAmount !== 'ALL';

    if (trimmedQuery.length < 2 && !hasCategoryFilter) {
      return;
    }

    const signature = JSON.stringify({
      q: trimmedQuery.toLowerCase(),
      p: selectedProvider,
      l: selectedLevel,
      c: selectedCategory,
      g: forGirlsOnly,
      d: forDisabilityOnly,
      w: westBengalOnly,
      s: selectedState,
      a: selectedAmount
    });

    if (lastLoggedSignatureRef.current === signature) {
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        const recentRaw = sessionStorage.getItem('yogya.last_search_sig');
        if (recentRaw) {
          const recent = JSON.parse(recentRaw) as { sig: string; at: number };
          if (recent.sig === signature && Date.now() - recent.at < 15000) {
            lastLoggedSignatureRef.current = signature;
            return;
          }
        }
      } catch {
        // Ignore sessionStorage errors
      }

      const categories = classifyQueryCategories({
        queryText: trimmedQuery,
        provider: selectedProvider,
        level: selectedLevel,
        category: selectedCategory,
        amount: selectedAmount,
        state: selectedState,
        eligibility: selectedEligibility,
        forGirlsOnly,
        forDisabilityOnly,
        westBengalOnly,
        openNowOnly
      });

      const source: SearchQuerySource =
        trimmedQuery.length >= 2
          ? 'search'
          : hadInitialCategoryParamRef.current
          ? 'home_quick_category'
          : 'category_filter';

      hadInitialCategoryParamRef.current = false;
      lastLoggedSignatureRef.current = signature;

      try {
        sessionStorage.setItem(
          'yogya.last_search_sig',
          JSON.stringify({ sig: signature, at: Date.now() })
        );
      } catch {
        // Ignore sessionStorage errors
      }

      logScholarshipSearchQuery({
        queryText: trimmedQuery,
        categories,
        filterSource: source,
        lang,
        resultCount: filteredScholarships.length
      });
    }, 750);

    return () => window.clearTimeout(timer);
  }, [
    scholarships.length,
    searchQuery,
    selectedProvider,
    selectedLevel,
    selectedCategory,
    selectedAmount,
    selectedState,
    selectedEligibility,
    forGirlsOnly,
    forDisabilityOnly,
    westBengalOnly,
    openNowOnly,
    lang,
    filteredScholarships.length
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            {t('dir.title')}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            {t('dir.showing', { shown: filteredScholarships.length, total: scholarships.length })}
          </p>
        </div>

        {/* View Mode Toggle (desktop) and Mobile Filter Trigger */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 py-2 px-3.5 rounded-xl border border-border-strong bg-surface text-text text-xs sm:text-sm font-semibold shadow-card cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary-text" />
            <span>{t('btn.filters')}</span>
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-action text-action-fg text-[11px] flex items-center justify-center font-bold">
                {formatNumber(activeFiltersCount)}
              </span>
            )}
          </button>

          <div className="hidden lg:flex items-center bg-surface-subtle p-1 rounded-xl border border-border">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-surface text-primary-text shadow-card'
                  : 'text-text-muted hover:text-text'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>{t('dir.view_cards', 'Cards')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-surface text-primary-text shadow-card'
                  : 'text-text-muted hover:text-text'
              }`}
              title="Compact Table View"
            >
              <TableIcon className="w-4 h-4" />
              <span>{t('dir.view_table', 'Table')}</span>
            </button>
          </div>

          <div className="relative">
            <select
              value={sortBy}
              aria-label="Sort scholarships"
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="py-2 pl-3 pr-8 rounded-xl border border-border-strong bg-surface text-text text-xs sm:text-sm font-semibold shadow-card appearance-none focus:outline-hidden focus:ring-2 focus:ring-focus-ring"
            >
              <option value="eligible-first">{t('sort.eligible_first', 'Sort: Eligible First (Recommended)')}</option>
              <option value="amount-desc">{t('sort.amount_desc', 'Sort: Amount (Highest First)')}</option>
              <option value="deadline-asc">{t('sort.deadline_asc', 'Sort: Deadline (Open First)')}</option>
              <option value="deadline-desc">{t('sort.deadline_desc', 'Sort: Deadline (Latest First)')}</option>
              <option value="name-asc">{t('sort.name_asc', 'Sort: Scheme Name (A-Z)')}</option>
              <option value="provider">{t('sort.provider', 'Sort: Provider Category')}</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Three Strict Eligibility Group Tabs (Not eligible hidden behind its tab by default) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="tablist" aria-label="Eligibility match groups">
        <button
          type="button"
          role="tab"
          aria-selected={selectedEligibility === 'eligible'}
          onClick={() => handleSelectEligibilityTab('eligible')}
          className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            selectedEligibility === 'eligible'
              ? 'bg-success-soft border-success-border text-success-text ring-2 ring-success-border/30'
              : 'bg-surface border-border text-text hover:border-border-strong'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-success-text shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">Eligible</div>
              <div className="text-[11px] opacity-80 truncate">All verified rules matched</div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-surface text-text border border-border text-xs font-extrabold tabular-nums shrink-0">
            {formatNumber(tabCounts.eligible)}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={selectedEligibility === 'almost_eligible'}
          onClick={() => handleSelectEligibilityTab('almost_eligible')}
          className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            selectedEligibility === 'almost_eligible'
              ? 'bg-warning-soft border-warning-border text-warning-text ring-2 ring-warning-border/30'
              : 'bg-surface border-border text-text hover:border-border-strong'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="w-5 h-5 text-warning-text shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">Check details</div>
              <div className="text-[11px] opacity-80 truncate">Missing info or incomplete rules</div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-surface text-text border border-border text-xs font-extrabold tabular-nums shrink-0">
            {formatNumber(tabCounts.almost_eligible)}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={selectedEligibility === 'not_eligible'}
          onClick={() => handleSelectEligibilityTab('not_eligible')}
          className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            selectedEligibility === 'not_eligible'
              ? 'bg-danger-soft border-danger-border text-danger-text ring-2 ring-danger-border/30'
              : 'bg-surface border-border text-text hover:border-border-strong'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <XCircle className="w-5 h-5 text-danger-text shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">Not eligible</div>
              <div className="text-[11px] opacity-80 truncate">Failed rule or closed scheme</div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-surface text-text border border-border text-xs font-extrabold tabular-nums shrink-0">
            {formatNumber(tabCounts.not_eligible)}
          </span>
        </button>
      </div>

      {/* Main Layout: Desktop Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Desktop Permanent Filter Sidebar */}
        <aside className="hidden lg:block bg-surface rounded-2xl border border-border p-5 space-y-6 shadow-card sticky top-20">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2 font-bold text-text text-sm">
              <Filter className="w-4 h-4 text-primary-text" />
              <span>{t('dir.filter_title', 'Filter Directory')}</span>
            </div>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-danger-text hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t('btn.reset', 'Reset')}</span>
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.search_label', 'Search')}</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('dir.search_placeholder', 'Scheme name, keyword...')}
                className="w-full py-2 pl-8 pr-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text focus:outline-hidden focus:ring-2 focus:ring-focus-ring"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.eligibility_filter', 'Eligibility Status')}</label>
            <select
              value={selectedEligibility}
              onChange={(e) => handleSelectEligibilityTab(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text font-medium focus:outline-hidden"
            >
              <option value="eligible">Eligible ({formatNumber(tabCounts.eligible)})</option>
              <option value="almost_eligible">Check details ({formatNumber(tabCounts.almost_eligible)})</option>
              <option value="not_eligible">Not eligible ({formatNumber(tabCounts.not_eligible)})</option>
              <option value="ALL">{t('dir.eligibility_all', 'All Match Tiers')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.amount_filter', 'Scholarship Amount')}</label>
            <select
              value={selectedAmount}
              onChange={(e) => setSelectedAmount(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text font-medium focus:outline-hidden"
            >
              <option value="ALL">{t('dir.amount_all', 'Any Amount')}</option>
              <option value="above-50k">{t('dir.amount_above_50k', 'Above ₹50,000 / year')}</option>
              <option value="25k-50k">{t('dir.amount_25k_50k', '₹25,000 - ₹50,000 / year')}</option>
              <option value="under-25k">{t('dir.amount_under_25k', 'Under ₹25,000 / year')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.state_filter', 'State of Domicile')}</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text font-medium focus:outline-hidden"
            >
              <option value="ALL">{t('dir.state_all', 'All States / Central')}</option>
              <option value="West Bengal">{t('dir.state_wb', 'West Bengal Domicile')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.provider_filter')}</label>
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text focus:outline-hidden"
            >
              <option value="ALL">{t('dir.provider_all')}</option>
              <option value="West Bengal">{t('opt.provider.wb')}</option>
              <option value="Central">{t('opt.provider.central')}</option>
              <option value="Private">{t('opt.provider.private')}</option>
              <option value="Fellowship">{t('opt.provider.fellowship')}</option>
              <option value="Other">{t('opt.provider.other')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.level_filter')}</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text focus:outline-hidden"
            >
              <option value="ALL">{t('dir.level_all')}</option>
              <option value="school">{t('opt.level.school')}</option>
              <option value="diploma">{t('opt.level.diploma_short')}</option>
              <option value="UG">{t('opt.level.ug_short')}</option>
              <option value="PG">{t('opt.level.pg_short')}</option>
              <option value="research">{t('opt.level.research_short')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted">{t('dir.category_filter')}</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-surface-subtle rounded-lg border border-border-strong text-text focus:outline-hidden"
            >
              <option value="ALL">{t('dir.category_all')}</option>
              <option value="SC">{t('opt.cat.sc')}</option>
              <option value="ST">{t('opt.cat.st')}</option>
              <option value="OBC-NCL">OBC-NCL</option>
              <option value="OBC">{t('opt.cat.obc')}</option>
              <option value="minority">{t('opt.cat.minority')}</option>
              <option value="EWS">{t('opt.cat.ews')}</option>
              <option value="General">{t('opt.cat.general')}</option>
            </select>
          </div>

          <div className="pt-2 border-t border-border space-y-2.5">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-text select-none">
              <input
                type="checkbox"
                checked={openNowOnly}
                onChange={(e) => setOpenNowOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-primary"
              />
              <span>{t('dir.open_only')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-text select-none">
              <input
                type="checkbox"
                checked={westBengalOnly}
                onChange={(e) => setWestBengalOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-primary"
              />
              <span>{t('dir.wb_only')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-text select-none">
              <input
                type="checkbox"
                checked={forGirlsOnly}
                onChange={(e) => setForGirlsOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-primary"
              />
              <span>{t('dir.girls_only')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-text select-none">
              <input
                type="checkbox"
                checked={forDisabilityOnly}
                onChange={(e) => setForDisabilityOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-primary"
              />
              <span>{t('dir.disability_only')}</span>
            </label>
          </div>
        </aside>

        {/* Results Container */}
        <div className="lg:col-span-3 space-y-4 min-w-0">
          {/* Active filter chips */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 pb-1">
              <span className="text-xs text-text-muted font-medium">{t('dir.applied_chips')}</span>
              {selectedProvider !== 'ALL' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-primary-soft text-primary-text border border-border">
                  {selectedProvider}
                  <button type="button" onClick={() => setSelectedProvider('ALL')} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedLevel !== 'ALL' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-primary-soft text-primary-text border border-border">
                  {selectedLevel.toUpperCase()}
                  <button type="button" onClick={() => setSelectedLevel('ALL')} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              {openNowOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-success-soft text-success-text border border-success-border">
                  {t('dir.chip_open')}
                  <button type="button" onClick={() => setOpenNowOnly(false)} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              {westBengalOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-info-soft text-info-text border border-info-border">
                  West Bengal
                  <button type="button" onClick={() => setWestBengalOnly(false)} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              {forGirlsOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-warning-soft text-warning-text border border-warning-border">
                  {t('dir.chip_girls')}
                  <button type="button" onClick={() => setForGirlsOnly(false)} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              {forDisabilityOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-warning-soft text-warning-text border border-warning-border">
                  {t('dir.chip_pwd')}
                  <button type="button" onClick={() => setForDisabilityOnly(false)} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedCategory !== 'ALL' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-warning-soft text-warning-text border border-warning-border">
                  {t('dir.chip_cat', { cat: selectedCategory })}
                  <button type="button" onClick={() => setSelectedCategory('ALL')} className="cursor-pointer"><X className="w-3 h-3" /></button>
                </span>
              )}
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-text-muted hover:text-text underline ml-1 cursor-pointer"
              >
                {t('btn.clear_all')}
              </button>
            </div>
          )}

          {/* Empty State */}
          {filteredScholarships.length === 0 ? (
            <div className="bg-surface rounded-2xl border border-border p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-surface-subtle flex items-center justify-center mx-auto text-text-muted">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-text">
                {selectedEligibility === 'eligible' && tabCounts.almost_eligible > 0
                  ? 'No schemes matched 100% of your profile yet'
                  : t('dir.empty_title')}
              </h3>
              <p className="text-sm text-text-muted max-w-md mx-auto">
                {selectedEligibility === 'eligible' && tabCounts.almost_eligible > 0
                  ? 'Complete any remaining profile fields or review the "Check details" tab for schemes needing verification.'
                  : t('dir.empty_sub')}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {selectedEligibility === 'eligible' && tabCounts.almost_eligible > 0 && (
                  <button
                    type="button"
                    onClick={() => handleSelectEligibilityTab('almost_eligible')}
                    className="py-2 px-5 rounded-xl text-sm font-bold bg-action text-action-fg hover:bg-action-hover transition-colors cursor-pointer"
                  >
                    View Check details ({formatNumber(tabCounts.almost_eligible)})
                  </button>
                )}
                <Link
                  to="/profile"
                  className="py-2 px-5 rounded-xl text-sm font-semibold border border-border-strong bg-surface text-text hover:bg-surface-subtle transition-colors"
                >
                  Complete profile
                </Link>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="py-2 px-5 rounded-xl text-sm font-semibold border border-border-strong bg-surface-subtle text-text hover:bg-surface transition-colors cursor-pointer"
                  >
                    {t('btn.reset_all')}
                  </button>
                )}
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {filteredScholarships.map((scholarship) => (
                <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
              ))}
            </div>
          ) : (
            <div className="bg-surface rounded-2xl border border-border overflow-hidden shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-surface-subtle border-b border-border text-text-muted font-semibold">
                      <th className="py-3 px-4">{t('dir.table_name')}</th>
                      <th className="py-3 px-3">{t('dir.table_provider')}</th>
                      <th className="py-3 px-3">{t('dir.table_level')}</th>
                      <th className="py-3 px-3">{t('dir.table_status')}</th>
                      <th className="py-3 px-3">{t('card.deadline_label')}</th>
                      <th className="py-3 px-3">{t('dir.table_match')}</th>
                      <th className="py-3 px-4 text-right">{t('dir.table_action')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredScholarships.map((s) => {
                      const evalResult = evaluations[s.id] || evaluateEligibility(s, profile, lang);
                      return (
                        <tr key={s.id} className="hover:bg-surface-subtle/60 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-text max-w-xs">
                            <Link to={`/scholarships/${s.id}`} className="hover:text-primary-text block line-clamp-1">
                              {s.name}
                            </Link>
                            <span className="text-[11px] font-normal text-text-muted line-clamp-1">
                              {evalResult.summaryReason}
                            </span>
                            {evalResult.criteriaIncomplete && !evalResult.isExpiredOrClosed && (
                              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-warning-text">
                                <AlertTriangle className="w-3 h-3" />
                                Criteria incomplete
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-surface-subtle text-text-muted border border-border">
                              {s.provider}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap text-xs text-text-muted uppercase">
                            {s.level.join(', ')}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <StatusBadge status={evalResult.isExpiredOrClosed ? 'CLOSED' : s.status} />
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap text-xs text-text-muted tabular-nums">
                            {s.deadline ? formatDate(s.deadline) : t('dir.ongoing_cycle')}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <MatchResultBadge status={evalResult.status} size="sm" />
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <Link
                              to={`/scholarships/${s.id}`}
                              className="inline-flex py-1.5 px-3 rounded-lg text-xs font-semibold bg-surface-subtle text-text hover:bg-action hover:text-action-fg transition-colors"
                            >
                              {t('btn.details')}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bottom Disclaimer */}
          <div className="pt-4">
            <DisclaimerBanner compact />
          </div>
        </div>
      </div>

      {/* Mobile Slide-Up Filter Modal Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full max-h-[85vh] bg-surface-elevated rounded-t-3xl sm:rounded-2xl p-5 overflow-y-auto space-y-5 border border-border">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2 font-bold text-text text-base">
                <SlidersHorizontal className="w-5 h-5 text-primary-text" />
                <span>{t('dir.filter_modal_title')}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg text-text-muted hover:text-text cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">{t('dir.eligibility_filter')}</label>
              <select
                value={selectedEligibility}
                onChange={(e) => handleSelectEligibilityTab(e.target.value)}
                className="w-full py-2.5 px-3 text-sm bg-surface-subtle rounded-xl border border-border-strong text-text font-medium"
              >
                <option value="eligible">Eligible ({formatNumber(tabCounts.eligible)})</option>
                <option value="almost_eligible">Check details ({formatNumber(tabCounts.almost_eligible)})</option>
                <option value="not_eligible">Not eligible ({formatNumber(tabCounts.not_eligible)})</option>
                <option value="ALL">{t('dir.eligibility_all')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">{t('dir.amount_filter')}</label>
              <select
                value={selectedAmount}
                onChange={(e) => setSelectedAmount(e.target.value)}
                className="w-full py-2.5 px-3 text-sm bg-surface-subtle rounded-xl border border-border-strong text-text font-medium"
              >
                <option value="ALL">{t('dir.amount_all')}</option>
                <option value="above-50k">{t('dir.amount_above_50k')}</option>
                <option value="25k-50k">{t('dir.amount_25k_50k')}</option>
                <option value="under-25k">{t('dir.amount_under_25k')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">{t('dir.state_filter')}</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full py-2.5 px-3 text-sm bg-surface-subtle rounded-xl border border-border-strong text-text font-medium"
              >
                <option value="ALL">{t('dir.state_all')}</option>
                <option value="West Bengal">{t('dir.state_wb')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">{t('dir.provider_filter')}</label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full py-2.5 px-3 text-sm bg-surface-subtle rounded-xl border border-border-strong text-text"
              >
                <option value="ALL">{t('dir.provider_all')}</option>
                <option value="West Bengal">{t('opt.provider.wb')}</option>
                <option value="Central">{t('opt.provider.central')}</option>
                <option value="Private">{t('opt.provider.private')}</option>
                <option value="Fellowship">{t('opt.provider.fellowship')}</option>
                <option value="Other">{t('opt.provider.other')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">{t('dir.level_filter')}</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full py-2.5 px-3 text-sm bg-surface-subtle rounded-xl border border-border-strong text-text"
              >
                <option value="ALL">{t('dir.level_all')}</option>
                <option value="school">{t('opt.level.school')}</option>
                <option value="diploma">{t('opt.level.diploma_short')}</option>
                <option value="UG">{t('opt.level.ug_short')}</option>
                <option value="PG">{t('opt.level.pg_short')}</option>
                <option value="research">{t('opt.level.research_short')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">{t('dir.category_filter')}</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full py-2.5 px-3 text-sm bg-surface-subtle rounded-xl border border-border-strong text-text"
              >
                <option value="ALL">{t('dir.category_all')}</option>
                <option value="SC">{t('opt.cat.sc')}</option>
                <option value="ST">{t('opt.cat.st')}</option>
                <option value="OBC-NCL">OBC-NCL</option>
                <option value="OBC">{t('opt.cat.obc')}</option>
                <option value="minority">{t('opt.cat.minority')}</option>
                <option value="EWS">{t('opt.cat.ews')}</option>
                <option value="General">{t('opt.cat.general')}</option>
              </select>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border text-sm font-medium text-text">
                <span>{t('dir.open_only')}</span>
                <input
                  type="checkbox"
                  checked={openNowOnly}
                  onChange={(e) => setOpenNowOnly(e.target.checked)}
                  className="w-5 h-5 rounded accent-primary"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border text-sm font-medium text-text">
                <span>{t('dir.wb_only')}</span>
                <input
                  type="checkbox"
                  checked={westBengalOnly}
                  onChange={(e) => setWestBengalOnly(e.target.checked)}
                  className="w-5 h-5 rounded accent-primary"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border text-sm font-medium text-text">
                <span>{t('dir.girls_only')}</span>
                <input
                  type="checkbox"
                  checked={forGirlsOnly}
                  onChange={(e) => setForGirlsOnly(e.target.checked)}
                  className="w-5 h-5 rounded accent-primary"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border text-sm font-medium text-text">
                <span>{t('dir.disability_only')}</span>
                <input
                  type="checkbox"
                  checked={forDisabilityOnly}
                  onChange={(e) => setForDisabilityOnly(e.target.checked)}
                  className="w-5 h-5 rounded accent-primary"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-1/3 py-3 rounded-xl border border-border-strong text-text font-semibold text-sm cursor-pointer"
              >
                {t('btn.reset')}
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-2/3 py-3 rounded-xl bg-action text-action-fg font-bold text-sm shadow-card hover:bg-action-hover transition-colors cursor-pointer"
              >
                {t('dir.show_results', { count: filteredScholarships.length })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
