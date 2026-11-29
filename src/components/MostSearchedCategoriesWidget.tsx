import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, RefreshCw, Search, X, ArrowUpRight } from 'lucide-react';
import { SearchQueryLogEntry } from '../types';
import {
  AnalyticsTimeWindow,
  aggregateSearchQueryAnalytics
} from '../services/searchAnalyticsService';

interface MostSearchedCategoriesWidgetProps {
  searchQueries: SearchQueryLogEntry[];
  loading?: boolean;
  onRefresh?: () => Promise<void> | void;
}

const CHART_COLOR_VARS = [
  'var(--theme-chart-1)',
  'var(--theme-chart-2)',
  'var(--theme-chart-3)',
  'var(--theme-chart-4)',
  'var(--theme-chart-5)',
  'var(--theme-chart-6)'
];

function formatRelativeDate(ms: number | null): string {
  if (!ms) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN-u-nu-latn', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

export const MostSearchedCategoriesWidget: React.FC<MostSearchedCategoriesWidgetProps> = ({
  searchQueries,
  loading = false,
  onRefresh
}) => {
  const [timeWindow, setTimeWindow] = useState<AnalyticsTimeWindow>('30d');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const summary = useMemo(
    () => aggregateSearchQueryAnalytics(searchQueries, timeWindow),
    [searchQueries, timeWindow]
  );

  const visibleCategories = useMemo(
    () => (showAllCategories ? summary.categories : summary.categories.slice(0, 7)),
    [summary.categories, showAllCategories]
  );

  const maxCategoryCount = useMemo(
    () => (summary.categories.length > 0 ? Math.max(...summary.categories.map((c) => c.count)) : 1),
    [summary.categories]
  );

  const filteredTopTerms = useMemo(() => {
    const terms = selectedCategory
      ? summary.topTerms.filter((t) => t.categories.includes(selectedCategory))
      : summary.topTerms;
    return terms.slice(0, 8);
  }, [summary.topTerms, selectedCategory]);

  const handleManualRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const windowLabel =
    timeWindow === '7d' ? 'Last 7 days' : timeWindow === '30d' ? 'Last 30 days' : 'All recorded queries';

  const topCategory = summary.categories[0];

  return (
    <section
      aria-labelledby="searched-categories-heading"
      className="bg-surface rounded-2xl border border-border shadow-card overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary-text shrink-0" />
            <h3
              id="searched-categories-heading"
              className="text-sm font-bold text-text truncate"
            >
              Most Searched Scholarship Categories
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-text-muted tabular-nums">
            <span>{summary.totalQueries} user queries</span>
            <span aria-hidden="true">·</span>
            <span>{summary.uniqueTermsCount} distinct search terms</span>
            <span aria-hidden="true">·</span>
            <span>{windowLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Analytics time range"
            className="flex items-center p-1 rounded-xl bg-surface-subtle border border-border"
          >
            {(
              [
                { id: '7d', label: '7D' },
                { id: '30d', label: '30D' },
                { id: 'all', label: 'All' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTimeWindow(opt.id);
                  setSelectedCategory(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timeWindow === opt.id
                    ? 'bg-surface text-primary-text shadow-card'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {onRefresh && (
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-strong text-xs font-semibold text-text hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              aria-label="Refresh search analytics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      {!loading && summary.totalQueries > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border border-b border-border bg-surface-subtle">
          <div className="px-5 py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-text-muted">Leading Category</span>
            <span className="text-xs font-bold text-text truncate">
              {topCategory ? topCategory.category : '—'}
              {topCategory ? (
                <span className="ml-1.5 font-mono font-semibold text-primary-text tabular-nums">
                  ({topCategory.count})
                </span>
              ) : null}
            </span>
          </div>
          <div className="px-5 py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-text-muted">Query Origins</span>
            <span className="text-xs font-semibold text-text font-mono tabular-nums">
              {summary.textQueryCount} typed · {summary.filterClickCount} filter
            </span>
          </div>
          <div className="px-5 py-3 flex items-baseline justify-between gap-2">
            <span className="text-xs text-text-muted">Avg Results Matched</span>
            <span className="text-xs font-semibold text-text font-mono tabular-nums">
              {summary.avgResultCount} schemes
            </span>
          </div>
        </div>
      )}

      {/* Body */}
      {loading ? (
        <div className="p-5 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="space-y-1.5 animate-pulse">
              <div className="h-3.5 w-48 bg-surface-subtle rounded" />
              <div className="h-2.5 w-full bg-surface-subtle rounded" />
            </div>
          ))}
        </div>
      ) : summary.totalQueries === 0 ? (
        <div className="px-6 py-12 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-surface-subtle text-text-muted flex items-center justify-center mx-auto">
            <Search className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <p className="text-sm font-semibold text-text">
              No student search queries recorded for this period
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              This chart updates from live Firestore search and category filter events whenever students explore the scholarship directory.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            {timeWindow !== 'all' && searchQueries.length > 0 && (
              <button
                type="button"
                onClick={() => setTimeWindow('all')}
                className="px-3.5 py-2 rounded-xl border border-border-strong text-xs font-semibold text-text hover:bg-surface-subtle cursor-pointer"
              >
                View All Time ({searchQueries.length})
              </button>
            )}
            <Link
              to="/scholarships"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-semibold transition-colors"
            >
              <span>Open Scholarship Directory</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {/* Left Panel: SVG Category Distribution Bars */}
          <div className="lg:col-span-7 p-5 space-y-4 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-text">
                Category Demand Distribution
              </span>
              <span className="text-[11px] text-text-muted">
                Click a category to inspect queries
              </span>
            </div>

            <div className="space-y-2.5" role="list" aria-label="Most searched scholarship categories">
              {visibleCategories.map((cat, idx) => {
                const barWidthPct = Math.max(4, Math.round((cat.count / maxCategoryCount) * 100));
                const fill = CHART_COLOR_VARS[Math.min(idx, CHART_COLOR_VARS.length - 1)];
                const isSelected = selectedCategory === cat.category;
                const rankLabel = String(idx + 1).padStart(2, '0');

                return (
                  <button
                    key={cat.category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedCategory((prev) => (prev === cat.category ? null : cat.category))
                    }
                    className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer block ${
                      isSelected
                        ? 'bg-primary-soft ring-1 ring-focus-ring'
                        : 'hover:bg-surface-subtle'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3 mb-1.5">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-[11px] font-mono text-text-muted tabular-nums shrink-0">
                          {rankLabel}
                        </span>
                        <span className="text-xs font-semibold text-text truncate">
                          {cat.category}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1.5 font-mono tabular-nums text-xs shrink-0">
                        <span className="font-bold text-text">{cat.count}</span>
                        <span className="text-text-muted" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-text-muted w-9 text-right">{cat.sharePct}%</span>
                      </div>
                    </div>

                    <svg
                      width="100%"
                      height="8"
                      role="img"
                      aria-label={`${cat.category}: ${cat.count} queries (${cat.sharePct}%)`}
                      className="block overflow-visible"
                    >
                      <rect
                        x="0"
                        y="0"
                        width="100%"
                        height="8"
                        rx="4"
                        fill="var(--theme-surface-subtle)"
                      />
                      <rect
                        x="0"
                        y="0"
                        width={`${barWidthPct}%`}
                        height="8"
                        rx="4"
                        fill={fill}
                      />
                    </svg>

                    {cat.topTerms.length > 0 && (
                      <p className="mt-1.5 text-[11px] text-text-muted truncate">
                        Queries: {cat.topTerms.join(' · ')}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {summary.categories.length > 7 && (
              <button
                type="button"
                onClick={() => setShowAllCategories((v) => !v)}
                className="text-xs font-semibold text-primary-text hover:underline cursor-pointer"
              >
                {showAllCategories
                  ? 'Show top 7 categories'
                  : `Show all ${summary.categories.length} categories`}
              </button>
            )}
          </div>

          {/* Right Panel: Top User Search Terms */}
          <div className="lg:col-span-5 p-5 flex flex-col min-w-0">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
              <span className="text-xs font-semibold text-text truncate">
                {selectedCategory ? `Queries in ${selectedCategory}` : 'Top User Search Queries'}
              </span>
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-text hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {filteredTopTerms.length === 0 ? (
              <div className="py-10 text-center text-xs text-text-muted">
                No individual queries recorded under this category yet.
              </div>
            ) : (
              <div className="divide-y divide-border flex-1">
                {filteredTopTerms.map((item) => (
                  <div
                    key={`${item.term}-${item.primaryCategory}`}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-text truncate">{item.term}</p>
                      <p className="text-[11px] text-text-muted truncate tabular-nums">
                        {item.primaryCategory} · Avg {item.avgResults} results ·{' '}
                        {formatRelativeDate(item.lastSearchedAt)}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-text tabular-nums shrink-0">
                      {item.count}×
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
