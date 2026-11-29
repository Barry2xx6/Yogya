/**
 * @file searchAnalyticsService.ts
 * Real user search & category query telemetry (Firestore `searchQueries`)
 * and deterministic category classification for the Admin Analytics widget.
 */

import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db } from './firebase';
import {
  CategorySearchStat,
  LanguageCode,
  SearchQueryAnalyticsSummary,
  SearchQueryLogEntry,
  SearchQuerySource,
  TopSearchTermStat
} from '../types';

export interface SearchClassificationInput {
  queryText?: string;
  provider?: string;
  level?: string;
  category?: string;
  amount?: string;
  state?: string;
  eligibility?: string;
  forGirlsOnly?: boolean;
  forDisabilityOnly?: boolean;
  westBengalOnly?: boolean;
  openNowOnly?: boolean;
}

export type AnalyticsTimeWindow = '7d' | '30d' | 'all';

const KEYWORD_CATEGORY_RULES: Array<{ category: string; pattern: RegExp }> = [
  {
    category: 'West Bengal Schemes',
    pattern:
      /\b(west bengal|bengal|wb|svmcm|vivekananda|bikash bhavan|oasis|aikyashree|kanyashree|nabanna|taruner|sikshashree|medhashree|rupashree|sabooj)\b/i
  },
  {
    category: 'Girls & Women',
    pattern:
      /\b(girl|girls|women|woman|female|kanyashree|pragati|begum|single girl|lady|mahila|widow|beti)\b/i
  },
  {
    category: 'SC / ST / OBC',
    pattern:
      /\b(sc|st|obc|ebc|dnt|ews|oasis|scheduled caste|scheduled tribe|other backward|post[- ]?matric|pre[- ]?matric|caste|medhashree|sikshashree)\b/i
  },
  {
    category: 'Minority',
    pattern:
      /\b(minority|minorities|aikyashree|muslim|christian|sikh|buddhist|jain|parsi|maulana|begum hazrat|waqf)\b/i
  },
  {
    category: 'Differently-Abled (PwD)',
    pattern:
      /\b(disability|disabled|pwd|divyang|saksham|handicapped|blind|visual|hearing|specially[- ]?abled|orthopedic)\b/i
  },
  {
    category: 'Undergraduate (UG)',
    pattern:
      /\b(ug|undergraduate|b\.?tech|btech|engineering|medical|mbbs|bds|b\.?sc|bsc|b\.?com|bcom|b\.?a|llb|bba|bca|b\.?pharm|bpharm|nursing|diploma|polytechnic|iti|degree|college|honours)\b/i
  },
  {
    category: 'Postgraduate & Research',
    pattern:
      /\b(pg|postgraduate|research|phd|ph\.?d|m\.?tech|mtech|m\.?sc|msc|m\.?a|mba|mca|fellowship|jrf|srf|net|gate|postdoc|doctoral|ins?pire)\b/i
  },
  {
    category: 'School (Class 9-12)',
    pattern:
      /\b(school|class ?(5|6|7|8|9|10|11|12)|madhyamik|hs|higher secondary|secondary|high school|nmms|ntse|vidyasagar)\b/i
  },
  {
    category: 'Central & NSP Schemes',
    pattern:
      /\b(central|nsp|national scholarship|pm[- ]?usp|pm[- ]?yashasvi|aicte|ugc|dst|dbt|icmr|csir|ishan uday|pragati|saksham|merit[- ]?cum[- ]?means|csss|kvpy|inspire)\b/i
  },
  {
    category: 'Private & Corporate',
    pattern:
      /\b(private|corporate|csr|tata|reliance|hdfc|aditya birla|kotak|loreal|infosys|wipro|jindal|sitaram|ongc|lic|sbi|foundation|trust|azim premji|bharti|ffe)\b/i
  }
];

function addUniqueCategory(list: string[], categoryName: string) {
  const clean = categoryName.trim().slice(0, 60);
  if (clean && !list.includes(clean)) {
    list.push(clean);
  }
}

/**
 * Classifies a student search query & active filters into canonical scholarship categories.
 * Returns at least 1 category (maximum 5, matching Firestore rules).
 */
export function classifyQueryCategories(input: SearchClassificationInput): string[] {
  const matched: string[] = [];
  const text = (input.queryText || '').trim();

  // 1. Explicit filter selections take priority for high signal fidelity
  if (input.westBengalOnly || input.provider === 'West Bengal' || input.state === 'West Bengal') {
    addUniqueCategory(matched, 'West Bengal Schemes');
  }
  if (input.forGirlsOnly) {
    addUniqueCategory(matched, 'Girls & Women');
  }
  if (input.forDisabilityOnly) {
    addUniqueCategory(matched, 'Differently-Abled (PwD)');
  }
  if (input.provider === 'Central') {
    addUniqueCategory(matched, 'Central & NSP Schemes');
  } else if (input.provider === 'Private') {
    addUniqueCategory(matched, 'Private & Corporate');
  } else if (input.provider === 'Fellowship') {
    addUniqueCategory(matched, 'Postgraduate & Research');
  } else if (input.provider === 'Other') {
    addUniqueCategory(matched, 'General & Merit');
  }

  if (input.category && input.category !== 'ALL') {
    if (input.category === 'minority') {
      addUniqueCategory(matched, 'Minority');
    } else if (['SC', 'ST', 'OBC', 'EBC', 'DNT', 'EWS'].includes(input.category)) {
      addUniqueCategory(matched, 'SC / ST / OBC');
    } else if (input.category === 'General') {
      addUniqueCategory(matched, 'General & Merit');
    }
  }

  if (input.level && input.level !== 'ALL') {
    if (input.level === 'school') {
      addUniqueCategory(matched, 'School (Class 9-12)');
    } else if (input.level === 'UG' || input.level === 'diploma') {
      addUniqueCategory(matched, 'Undergraduate (UG)');
    } else if (input.level === 'PG' || input.level === 'research') {
      addUniqueCategory(matched, 'Postgraduate & Research');
    }
  }

  // 2. Keyword matching on user free-text query
  if (text.length > 0) {
    for (const rule of KEYWORD_CATEGORY_RULES) {
      if (rule.pattern.test(text)) {
        addUniqueCategory(matched, rule.category);
      }
      if (matched.length >= 5) break;
    }
  }

  // 3. Secondary fallback for high-value / open filters or general merit queries
  if (matched.length === 0) {
    if (input.amount && input.amount !== 'ALL') {
      addUniqueCategory(matched, 'High-Value Merit');
    } else {
      addUniqueCategory(matched, 'General & Merit');
    }
  }

  return matched.slice(0, 5);
}

/**
 * Formats a concise human label for filter-only queries when queryText is empty.
 */
export function buildFilterSummaryLabel(input: SearchClassificationInput): string {
  const parts: string[] = [];
  if (input.provider && input.provider !== 'ALL') parts.push(input.provider);
  if (input.westBengalOnly && input.provider !== 'West Bengal') parts.push('West Bengal');
  if (input.forGirlsOnly) parts.push('Girls Only');
  if (input.forDisabilityOnly) parts.push('PwD / Disability');
  if (input.category && input.category !== 'ALL') parts.push(input.category.toUpperCase());
  if (input.level && input.level !== 'ALL') parts.push(input.level.toUpperCase());
  if (input.state && input.state !== 'ALL' && input.provider !== 'West Bengal') parts.push(input.state);
  if (input.amount && input.amount !== 'ALL') parts.push(input.amount);
  if (input.eligibility && input.eligibility !== 'ALL') parts.push(input.eligibility.replace('_', ' '));
  return parts.length > 0 ? `Filter: ${parts.join(' · ')}` : 'Category Filter';
}

/**
 * Logs a validated search or category filter query to Firestore `searchQueries`.
 * Never blocks or throws into the student UI.
 */
export async function logScholarshipSearchQuery(params: {
  queryText: string;
  categories: string[];
  filterSource: SearchQuerySource;
  lang: LanguageCode;
  resultCount: number;
}): Promise<void> {
  try {
    const cleanQuery = params.queryText.trim().slice(0, 120);
    const cleanCategories = params.categories
      .map((c) => c.trim().slice(0, 60))
      .filter((c) => c.length > 0)
      .slice(0, 5);

    if (cleanCategories.length === 0) {
      cleanCategories.push('General & Merit');
    }

    const safeLang: LanguageCode =
      params.lang === 'hi' || params.lang === 'bn' ? params.lang : 'en';
    const safeResultCount = Math.max(0, Math.min(10000, Math.floor(params.resultCount || 0)));

    await addDoc(collection(db, 'searchQueries'), {
      queryText: cleanQuery,
      category: cleanCategories[0],
      categories: cleanCategories,
      filterSource: params.filterSource,
      lang: safeLang,
      uid: auth.currentUser?.uid || null,
      resultCount: safeResultCount,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    // Telemetry must never interrupt student discovery flow
    console.warn('Search query telemetry skipped:', err);
  }
}

/**
 * Fetches recent user search & category query logs (Admin-only via Firestore rules).
 */
export async function fetchRecentSearchQueries(maxRows = 500): Promise<SearchQueryLogEntry[]> {
  const q = query(
    collection(db, 'searchQueries'),
    orderBy('createdAt', 'desc'),
    limit(maxRows)
  );
  const snap = await getDocs(q);
  const rows: SearchQueryLogEntry[] = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data() as Omit<SearchQueryLogEntry, 'id'>;
    rows.push({
      id: docSnap.id,
      queryText: typeof data.queryText === 'string' ? data.queryText : '',
      category: typeof data.category === 'string' ? data.category : 'General & Merit',
      categories:
        Array.isArray(data.categories) && data.categories.length > 0
          ? data.categories
          : [data.category || 'General & Merit'],
      filterSource: data.filterSource || 'search',
      lang: data.lang || 'en',
      uid: data.uid ?? null,
      resultCount: typeof data.resultCount === 'number' ? data.resultCount : 0,
      createdAt: data.createdAt
    });
  });
  return rows;
}

export function extractTimestampMs(ts: any): number | null {
  if (!ts) return null;
  try {
    if (typeof ts?.toMillis === 'function') return ts.toMillis();
    if (typeof ts?.toDate === 'function') return ts.toDate().getTime();
    const d = new Date(ts);
    return isNaN(d.getTime()) ? null : d.getTime();
  } catch {
    return null;
  }
}

/**
 * Aggregates raw user search query logs into category distribution and top user search terms.
 */
export function aggregateSearchQueryAnalytics(
  entries: SearchQueryLogEntry[],
  timeWindow: AnalyticsTimeWindow
): SearchQueryAnalyticsSummary {
  const now = Date.now();
  const cutoffMs =
    timeWindow === '7d'
      ? now - 7 * 24 * 60 * 60 * 1000
      : timeWindow === '30d'
      ? now - 30 * 24 * 60 * 60 * 1000
      : 0;

  const filtered =
    cutoffMs > 0
      ? entries.filter((entry) => {
          const ms = extractTimestampMs(entry.createdAt);
          return ms === null ? true : ms >= cutoffMs;
        })
      : entries;

  if (filtered.length === 0) {
    return {
      totalQueries: 0,
      textQueryCount: 0,
      filterClickCount: 0,
      uniqueTermsCount: 0,
      avgResultCount: 0,
      categories: [],
      topTerms: []
    };
  }

  const categoryMap = new Map<
    string,
    {
      count: number;
      textQueryCount: number;
      filterClickCount: number;
      termCounts: Map<string, number>;
    }
  >();

  const termMap = new Map<
    string,
    {
      displayTerm: string;
      isFilterOnly: boolean;
      primaryCategory: string;
      categories: Set<string>;
      count: number;
      totalResults: number;
      lastSearchedAt: number | null;
    }
  >();

  let totalCategoryHits = 0;
  let textQueryCount = 0;
  let filterClickCount = 0;
  let totalResultSum = 0;

  for (const item of filtered) {
    const rawQuery = (item.queryText || '').trim();
    const hasText = rawQuery.length > 0;
    const ms = extractTimestampMs(item.createdAt);

    if (hasText) textQueryCount += 1;
    else filterClickCount += 1;

    totalResultSum += Math.max(0, item.resultCount || 0);

    const cats =
      Array.isArray(item.categories) && item.categories.length > 0
        ? Array.from(new Set(item.categories))
        : [item.category || 'General & Merit'];

    for (const cat of cats) {
      totalCategoryHits += 1;
      const existingCat = categoryMap.get(cat) || {
        count: 0,
        textQueryCount: 0,
        filterClickCount: 0,
        termCounts: new Map<string, number>()
      };
      existingCat.count += 1;
      if (hasText) {
        existingCat.textQueryCount += 1;
        const normalizedTerm = rawQuery.toLowerCase();
        existingCat.termCounts.set(
          normalizedTerm,
          (existingCat.termCounts.get(normalizedTerm) || 0) + 1
        );
      } else {
        existingCat.filterClickCount += 1;
      }
      categoryMap.set(cat, existingCat);
    }

    const termKey = hasText ? `q:${rawQuery.toLowerCase()}` : `c:${item.category}`;
    const displayTerm = hasText ? rawQuery : `Filter: ${item.category}`;
    const existingTerm = termMap.get(termKey) || {
      displayTerm,
      isFilterOnly: !hasText,
      primaryCategory: item.category || cats[0],
      categories: new Set<string>(),
      count: 0,
      totalResults: 0,
      lastSearchedAt: ms
    };

    existingTerm.count += 1;
    existingTerm.totalResults += Math.max(0, item.resultCount || 0);
    cats.forEach((c) => existingTerm.categories.add(c));
    if (ms !== null && (existingTerm.lastSearchedAt === null || ms > existingTerm.lastSearchedAt)) {
      existingTerm.lastSearchedAt = ms;
    }
    termMap.set(termKey, existingTerm);
  }

  const categories: CategorySearchStat[] = Array.from(categoryMap.entries())
    .map(([category, bucket]) => {
      const sortedTerms = Array.from(bucket.termCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([t]) => t);

      return {
        category,
        count: bucket.count,
        sharePct: totalCategoryHits > 0 ? Math.round((bucket.count / totalCategoryHits) * 100) : 0,
        textQueryCount: bucket.textQueryCount,
        filterClickCount: bucket.filterClickCount,
        topTerms: sortedTerms
      };
    })
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));

  const topTerms: TopSearchTermStat[] = Array.from(termMap.values())
    .map((t) => ({
      term: t.displayTerm,
      isFilterOnly: t.isFilterOnly,
      primaryCategory: t.primaryCategory,
      categories: Array.from(t.categories),
      count: t.count,
      avgResults: t.count > 0 ? Math.round(t.totalResults / t.count) : 0,
      lastSearchedAt: t.lastSearchedAt
    }))
    .sort((a, b) => b.count - a.count || (b.lastSearchedAt || 0) - (a.lastSearchedAt || 0));

  const uniqueTextTerms = Array.from(termMap.keys()).filter((k) => k.startsWith('q:')).length;

  return {
    totalQueries: filtered.length,
    textQueryCount,
    filterClickCount,
    uniqueTermsCount: uniqueTextTerms,
    avgResultCount: Math.round(totalResultSum / filtered.length),
    categories,
    topTerms
  };
}
