/**
 * @file matcher.ts
 * Pure, strict eligibility matching engine for Yogya scholarships.
 * Evaluates every applicable criterion into PASS | FAIL | UNKNOWN and guarantees
 * zero false positives on Eligible results.
 */

import {
  Scholarship,
  ScholarshipCriteria,
  StudentProfile,
  MatchEvaluation,
  MatchResultStatus,
  EligibilityGroup,
  LanguageCode,
  CriterionCheck,
  CriterionOutcome,
  TriStateAnswer,
  CategoryType
} from '../types';
import { translateKey, formatNumber } from './i18n';

export const MANDATORY_DISCLAIMER =
  'This site is a guide. Eligibility is decided by the scholarship provider. Always confirm details and apply on the official portal.';

const INCOME_BRACKET_BOUNDS: Record<string, [number, number] | null> = {
  'under-1L': [0, 100000],
  'under-1.5L': [0, 150000],
  'under-2.5L': [0, 250000],
  '1L-2.5L': [100000, 250000],
  '2.5L-4.5L': [250001, 450000],
  '4.5L-6L': [450001, 600000],
  '6L-8L': [600001, 800000],
  'above-8L': [800001, Infinity],
  'prefer_not_to_say': null,
  'unknown': null
};

const COURSE_GROUPS: Record<string, string[]> = {
  engineering: [
    'btech', 'be', 'engineering', 'engg', 'technology', 'technical', 'polytechnic',
    'cse', 'computer science', 'computer engineering', 'it', 'information technology',
    'software', 'mechanical', 'electrical', 'electronics', 'ece', 'eee', 'civil',
    'aerospace', 'marine', 'ai', 'artificial intelligence'
  ],
  medical: [
    'mbbs', 'bds', 'medical', 'medicine', 'bams', 'bhms', 'nursing', 'pharmacy', 'bpharm', 'pharma'
  ],
  science: [
    'bsc', 'bs', 'msc', 'science', 'natural sciences', 'basic sciences', 'pure science',
    'physics', 'chemistry', 'mathematics', 'maths', 'biology', 'life sciences',
    'biomedical', 'biotech', 'biotechnology', 'bioinformatics', 'geology', 'geophysics',
    'materials science', 'renewable energy', 'bstat', 'pcm', 'pcb', 'pcmb', 'stem'
  ],
  management: ['mba', 'bba', 'management', 'pgdm'],
  architecture: ['barch', 'architecture'],
  design: ['bdes', 'design', 'fashion', 'textile', 'handloom'],
  law: ['llb', 'ballb', 'law'],
  comp_apps: ['mca', 'bca', 'computer applications']
};

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

function courseMatches(studentCourse: string, allowedCourses: string[]): boolean {
  const normStudent = normalizeToken(studentCourse);
  if (!normStudent) return false;

  const normAllowed = allowedCourses.map(normalizeToken).filter(Boolean);
  if (normAllowed.length === 0) return true;

  // Direct phrase or word inclusion match
  for (const target of normAllowed) {
    if (normStudent === target) return true;
    const targetWords = target.split(' ').filter((w) => w.length > 1);
    const studentWords = normStudent.split(' ').filter((w) => w.length > 1);
    if (
      normStudent.includes(target) &&
      (target.length >= 4 || studentWords.includes(target))
    ) {
      return true;
    }
    if (
      target.includes(normStudent) &&
      (normStudent.length >= 4 || targetWords.includes(normStudent))
    ) {
      return true;
    }
  }

  // Exact branch-level check vs broad stream check:
  // If allowedCourses does NOT include generic 'engineering' or 'stem' or 'science', only match equivalent aliases of the listed branches.
  const genericEngineeringListed = normAllowed.some((c) =>
    ['engineering', 'engg', 'btech', 'be', 'technology', 'technical'].includes(c)
  );
  const genericMedicalListed = normAllowed.some((c) => ['medical', 'medicine'].includes(c));
  const genericScienceListed = normAllowed.some((c) =>
    ['science', 'basic sciences', 'natural sciences', 'pure science', 'bsc', 'msc', 'stem'].includes(c)
  );

  // Explicit alias clusters for degree names
  const directAliases: string[][] = [
    ['btech', 'be', 'b e', 'b tech'],
    ['mbbs', 'bds', 'medical', 'medicine'],
    ['bsc', 'bs', 'b sc'],
    ['msc', 'm sc'],
    ['barch', 'architecture', 'b arch'],
    ['bdes', 'design', 'b des'],
    ['bpharm', 'pharmacy', 'b pharm', 'pharma'],
    ['llb', 'ballb', 'law'],
    ['mba', 'management', 'pgdm'],
    ['cse', 'computer science', 'computer engineering', 'it', 'information technology', 'software engineering'],
    ['ai', 'artificial intelligence'],
    ['mathematics', 'maths'],
    ['biotech', 'biotechnology']
  ];

  for (const cluster of directAliases) {
    const studentInCluster = cluster.some(
      (tok) => normStudent.split(' ').includes(tok) || normStudent.includes(tok)
    );
    const allowedInCluster = cluster.some((tok) =>
      normAllowed.some((a) => a === tok || a.split(' ').includes(tok))
    );
    if (studentInCluster && allowedInCluster) return true;
  }

  // Broad bucket check when allowedCourses explicitly names the broad stream (e.g., 'Engineering' or 'STEM' or 'Medical')
  if (genericEngineeringListed) {
    const studentIsEng = COURSE_GROUPS.engineering.some((tok) => normStudent.includes(tok));
    if (studentIsEng) return true;
  }
  if (genericMedicalListed) {
    const studentIsMed = COURSE_GROUPS.medical.some((tok) => normStudent.includes(tok));
    if (studentIsMed) return true;
  }
  if (genericScienceListed) {
    const studentIsSci = COURSE_GROUPS.science.some((tok) => normStudent.includes(tok));
    if (studentIsSci) return true;
  }

  return false;
}

function getCategoryAliases(cat: string): string[] {
  if (cat === 'OBC-NCL' || cat === 'OBC') return ['OBC', 'OBC-NCL'];
  return [cat];
}

function normalizeTriState(val: unknown): TriStateAnswer {
  if (val === true || val === 'yes') return 'yes';
  if (val === false || val === 'no') return 'no';
  if (val === 'prefer_not_to_say') return 'prefer_not_to_say';
  return '';
}

function formatDateYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function computeAgeOnDate(dobStr: string, refDate: Date): number | null {
  const birth = new Date(dobStr);
  if (Number.isNaN(birth.getTime())) return null;
  let age = refDate.getFullYear() - birth.getFullYear();
  const monthDiff = refDate.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && refDate.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function convertMarksToPercentage(
  val: number | null | undefined,
  scale: StudentProfile['education']['lastExamScale']
): number | null {
  if (typeof val !== 'number' || Number.isNaN(val) || val <= 0) return null;
  if (scale === 'cgpa_4') return Number(((val / 4) * 100).toFixed(2));
  if (scale === 'cgpa_10') return Number((val * 9.5).toFixed(2));
  if (!scale && val <= 10) return Number((val * 9.5).toFixed(2));
  return val;
}

function convertMarksToCGPA10(
  val: number | null | undefined,
  scale: StudentProfile['education']['lastExamScale']
): number | null {
  if (typeof val !== 'number' || Number.isNaN(val) || val <= 0) return null;
  if (scale === 'cgpa_4') return Number(((val / 4) * 10).toFixed(2));
  if (scale === 'cgpa_10') return val;
  if (scale === 'percentage' || val > 10) return Number((val / 9.5).toFixed(2));
  return val;
}

/**
 * Normalizes a scholarship's legacy structuredRules + modern criteria object
 * into a single canonical ScholarshipCriteria object.
 */
export function normalizeScholarshipCriteria(scholarship: Scholarship): ScholarshipCriteria {
  if (scholarship.criteria) {
    return scholarship.criteria;
  }

  const rules = scholarship.structuredRules || {};
  const rawCategories = rules.allowedCategories || [];
  const hasMinorityCat = rawCategories.includes('minority');
  const cleanCategories = rawCategories.filter((c): c is CategoryType => c !== 'minority');

  const states: string[] | 'all' =
    rules.requiresWestBengalDomicile || scholarship.provider === 'West Bengal'
      ? ['West Bengal']
      : rules.allowedStates && rules.allowedStates.length > 0 && !rules.allowedStates.includes('All India')
        ? rules.allowedStates
        : 'all';

  const minPercentage =
    typeof rules.minPercentageClass12 === 'number'
      ? rules.minPercentageClass12
      : typeof rules.minPercentageClass10 === 'number'
        ? rules.minPercentageClass10
        : null;

  const percentageBasis =
    typeof rules.minPercentageClass12 === 'number'
      ? 'class12'
      : typeof rules.minPercentageClass10 === 'number'
        ? 'class10'
        : undefined;

  return {
    levels: rules.allowedLevels || scholarship.level || [],
    schoolClasses: rules.schoolClasses,
    courses: rules.allowedCourses || [],
    states,
    categories: cleanCategories,
    genders: rules.allowedGenders || [],
    minorityCommunities:
      rules.allowedMinorities && rules.allowedMinorities.length > 0
        ? rules.allowedMinorities
        : hasMinorityCat
          ? ['Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Parsi']
          : [],
    minPercentage,
    percentageBasis,
    minCGPA: rules.minCGPA ?? null,
    minRank: rules.minRank ?? null,
    maxRank: rules.maxRank ?? null,
    entranceExamRequired: rules.entranceExamRequired ?? null,
    maxIncome: rules.maxAnnualIncome ?? null,
    minAge: rules.minAge ?? null,
    maxAge: rules.maxAge ?? null,
    ageReferenceDate: null,
    requiresDisability: Boolean(rules.requiresDisability),
    minDisabilityPercentage: rules.minDisabilityPercentage ?? null,
    requiresSingleGirlChild: Boolean(rules.requiresSingleGirlChild),
    requiresOrphan: Boolean(rules.requiresOrphan),
    requiresDefenceWard: Boolean(rules.requiresArmedForcesWard),
    requiresFreedomFighterWard: Boolean(rules.requiresFreedomFighterWard),
    requiresFirstGen: Boolean(rules.requiresFirstGen),
    requiresOccupation: rules.requiresOccupation || [],
    requiresBpl: Boolean(rules.requiresBpl),
    requiresHosteller: Boolean(rules.requiresHosteller),
    requiresKanyashree: Boolean(rules.requiresKanyashreeBeneficiary),
    requiresSportsperson: Boolean(rules.requiresSportsperson),
    instituteTypes: rules.allowedInstituteTypes || [],
    notReceivingOtherScholarship: Boolean(rules.notReceivingOtherScholarship),
    meritBased: Boolean(
      rules.meritBased ||
      minPercentage != null ||
      rules.minCGPA != null ||
      rules.maxRank != null
    ),
    reviewed: Boolean(rules.reviewed),
    incompleteReasons: rules.reviewed ? [] : ['Criteria require official portal verification']
  };
}

/**
 * Normalizes document name from scholarship text to standard document checklist IDs.
 */
export function mapDocumentNameToId(docName: string): string | null {
  const lower = docName.toLowerCase();
  if (lower.includes('photo')) return 'passport-photo';
  if (lower.includes('aadhaar') || lower.includes('id proof') || lower.includes('identity')) return 'id-proof';
  if (lower.includes('class 10') || lower.includes('madhyamik') || lower.includes('secondary marksheet')) return 'class-10-marksheet';
  if (lower.includes('class 12') || lower.includes('higher secondary') || lower.includes('10+2 marksheet')) return 'class-12-marksheet';
  if (lower.includes('latest semester') || lower.includes('qualifying marksheet') || lower.includes('graduation')) return 'latest-marksheet';
  if (lower.includes('bonafide') || lower.includes('admission') || lower.includes('enrollment')) return 'bonafide-cert';
  if (lower.includes('fee receipt')) return 'fee-receipt';
  if (lower.includes('income')) return 'income-cert';
  if (lower.includes('domicile') || lower.includes('residential')) return 'domicile-cert';
  if (lower.includes('caste') || lower.includes('category') || lower.includes('community')) return 'caste-cert';
  if (lower.includes('disability') || lower.includes('udid') || lower.includes('pwd')) return 'disability-cert';
  if (lower.includes('passbook') || lower.includes('cheque') || lower.includes('bank')) return 'bank-passbook';
  return null;
}

/**
 * Strict, pure eligibility evaluator.
 * - A single FAIL criterion -> NOT ELIGIBLE (never "almost eligible").
 * - Missing / Prefer-not-to-say values -> UNKNOWN -> CHECK DETAILS ("almost_eligible").
 * - Unreviewed scheme (`criteria.reviewed === false`) -> UNKNOWN -> never ELIGIBLE.
 * - Expired / Closed / Discontinued scheme -> NOT ELIGIBLE (`isExpiredOrClosed: true`).
 * - Eligible ONLY when every applicable criterion PASSes, zero UNKNOWNs, and scheme is active & reviewed.
 */
export function evaluateEligibility(
  scholarship: Scholarship,
  profile: StudentProfile | null,
  lang: LanguageCode = 'en',
  referenceDate?: Date
): MatchEvaluation {
  const now = referenceDate ?? new Date();
  const refYmd = formatDateYMD(now);
  const criteria = normalizeScholarshipCriteria(scholarship);

  const isEmptyProfile =
    !profile ||
    (!profile.personal?.name?.trim() &&
      !profile.education?.level &&
      !profile.domicile?.state?.trim() &&
      !profile.category &&
      profile.family?.annualIncome == null &&
      !profile.family?.incomeRange);

  if (isEmptyProfile) {
    return {
      scholarshipId: scholarship.id,
      status: 'Profile not completed',
      group: 'almost_eligible',
      matchPercentage: 0,
      isExpiredOrClosed:
        scholarship.status === 'CLOSED' ||
        scholarship.status === 'DISCONTINUED' ||
        Boolean(scholarship.deadline && /^\d{4}-\d{2}-\d{2}$/.test(scholarship.deadline) && scholarship.deadline < refYmd),
      criteriaIncomplete: !criteria.reviewed,
      summaryReason: translateKey('matcher.profile_incomplete_summary', lang),
      criteriaChecks: [],
      missingRequirements: [translateKey('matcher.missing_profile_details', lang)],
      eligibleReasons: [],
      disqualificationReasons: [],
      reasons: [translateKey('matcher.complete_profile_reason', lang)],
      disqualifications: [],
      matchedRulesCount: 0,
      totalApplicableRules: 0
    };
  }

  const checks: CriterionCheck[] = [];
  let isExpiredOrClosed = false;

  const pushCheck = (check: CriterionCheck) => {
    checks.push(check);
  };

  // 1. Scheme Status & Deadline check
  const hasIsoDeadline = Boolean(scholarship.deadline && /^\d{4}-\d{2}-\d{2}$/.test(scholarship.deadline));
  if (scholarship.status === 'CLOSED' || scholarship.status === 'DISCONTINUED') {
    isExpiredOrClosed = true;
    pushCheck({
      key: 'status',
      label: 'Scheme status',
      outcome: 'FAIL',
      studentValue: 'Applying now',
      requiredValue: 'Active / Open',
      reason: `Scheme is currently ${scholarship.status}.`
    });
  } else if (hasIsoDeadline && scholarship.deadline! < refYmd) {
    isExpiredOrClosed = true;
    pushCheck({
      key: 'deadline',
      label: 'Application deadline',
      outcome: 'FAIL',
      studentValue: refYmd,
      requiredValue: `On or before ${scholarship.deadline}`,
      reason: `Application deadline (${scholarship.deadline}) has passed.`
    });
  } else if (scholarship.status === 'RENEWAL ONLY') {
    pushCheck({
      key: 'status',
      label: 'Application type',
      outcome: 'UNKNOWN',
      studentValue: 'Not verified',
      requiredValue: 'Previous awardee renewal',
      reason: 'Renewal-only scheme: open only to existing beneficiaries promoted without break.'
    });
  } else if (scholarship.status === 'CHECK OFFICIAL SITE') {
    pushCheck({
      key: 'status',
      label: 'Cycle status',
      outcome: 'UNKNOWN',
      studentValue: 'Pending check',
      requiredValue: 'Active cycle confirmed on official portal',
      reason: 'Current cycle dates must be confirmed on the official portal.'
    });
  }

  // 2. Education Level (& School Class)
  if (criteria.levels && criteria.levels.length > 0) {
    const studentLevel = profile.education?.level;
    const reqLevelStr = criteria.levels.map((l) => l.toUpperCase()).join(', ');
    if (!studentLevel) {
      pushCheck({
        key: 'level',
        label: 'Education level',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: reqLevelStr,
        reason: translateKey('matcher.level_not_specified', lang),
        missingField: 'Current academic level'
      });
    } else if (!criteria.levels.includes(studentLevel)) {
      pushCheck({
        key: 'level',
        label: 'Education level',
        outcome: 'FAIL',
        studentValue: studentLevel.toUpperCase(),
        requiredValue: reqLevelStr,
        reason: translateKey('matcher.level_failed', lang, {
          allowed: reqLevelStr,
          student: studentLevel.toUpperCase()
        })
      });
    } else if (studentLevel === 'school' && criteria.schoolClasses && criteria.schoolClasses.length > 0) {
      const sClass = profile.education.schoolClass;
      const reqClassStr = `Class ${criteria.schoolClasses.join(', ')}`;
      if (!sClass) {
        pushCheck({
          key: 'schoolClass',
          label: 'School class',
          outcome: 'UNKNOWN',
          studentValue: 'Not specified',
          requiredValue: reqClassStr,
          reason: `Requires ${reqClassStr}; enter your current class in profile.`,
          missingField: 'School class (Class 9–12)'
        });
      } else if (criteria.schoolClasses.includes(sClass)) {
        pushCheck({
          key: 'level',
          label: 'Education level & class',
          outcome: 'PASS',
          studentValue: `School (Class ${sClass})`,
          requiredValue: reqClassStr,
          reason: `Enrolled in Class ${sClass}, which matches ${reqClassStr}.`
        });
      } else {
        pushCheck({
          key: 'level',
          label: 'School class',
          outcome: 'FAIL',
          studentValue: `Class ${sClass}`,
          requiredValue: reqClassStr,
          reason: `Restricted to ${reqClassStr} (your class: Class ${sClass}).`
        });
      }
    } else {
      pushCheck({
        key: 'level',
        label: 'Education level',
        outcome: 'PASS',
        studentValue: studentLevel.toUpperCase(),
        requiredValue: reqLevelStr,
        reason: translateKey('matcher.level_met', lang, { level: studentLevel.toUpperCase() })
      });
    }
  }

  // 3. Course / Stream
  if (criteria.courses && criteria.courses.length > 0) {
    const sCourse = (profile.education?.course || '').trim();
    const reqCourseStr = criteria.courses.slice(0, 6).join(', ') + (criteria.courses.length > 6 ? '…' : '');
    if (!sCourse) {
      pushCheck({
        key: 'course',
        label: 'Course / Stream',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: reqCourseStr,
        reason: `Requires ${reqCourseStr}; add your course or stream in profile.`,
        missingField: 'Course / Stream'
      });
    } else if (courseMatches(sCourse, criteria.courses)) {
      pushCheck({
        key: 'course',
        label: 'Course / Stream',
        outcome: 'PASS',
        studentValue: sCourse,
        requiredValue: reqCourseStr,
        reason: `Course "${sCourse}" aligns with eligible courses.`
      });
    } else {
      pushCheck({
        key: 'course',
        label: 'Course / Stream',
        outcome: 'FAIL',
        studentValue: sCourse,
        requiredValue: reqCourseStr,
        reason: `Course "${sCourse}" is outside eligible streams (${reqCourseStr}).`
      });
    }
  }

  // 4. State of Domicile
  if (criteria.states !== 'all' && Array.isArray(criteria.states) && criteria.states.length > 0) {
    const studentState = (profile.domicile?.state || '').trim();
    const reqStateStr = criteria.states.join(', ');
    if (!studentState) {
      pushCheck({
        key: 'state',
        label: 'State of domicile',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: reqStateStr,
        reason: `Requires domicile in ${reqStateStr}.`,
        missingField: 'State of domicile'
      });
    } else if (criteria.states.some((st) => st.toLowerCase() === studentState.toLowerCase())) {
      pushCheck({
        key: 'state',
        label: 'State of domicile',
        outcome: 'PASS',
        studentValue: studentState,
        requiredValue: reqStateStr,
        reason:
          criteria.states.length === 1 && criteria.states[0] === 'West Bengal'
            ? translateKey('matcher.wb_met', lang)
            : `Domicile state (${studentState}) matches ${reqStateStr}.`
      });
    } else {
      pushCheck({
        key: 'state',
        label: 'State of domicile',
        outcome: 'FAIL',
        studentValue: studentState,
        requiredValue: reqStateStr,
        reason:
          criteria.states.length === 1 && criteria.states[0] === 'West Bengal'
            ? translateKey('matcher.wb_failed', lang, { state: studentState })
            : `Restricted to ${reqStateStr} (your domicile: ${studentState}).`
      });
    }
  }

  // 5. Gender
  if (criteria.genders && criteria.genders.length > 0) {
    const sGender = profile.personal?.gender || '';
    const reqGenderStr = criteria.genders.join(', ');
    if (!sGender || sGender === 'prefer_not_to_say') {
      pushCheck({
        key: 'gender',
        label: 'Gender',
        outcome: 'UNKNOWN',
        studentValue: sGender === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not specified',
        requiredValue: reqGenderStr,
        reason: translateKey('matcher.gender_not_specified', lang),
        missingField: 'Gender'
      });
    } else if (criteria.genders.includes(sGender)) {
      pushCheck({
        key: 'gender',
        label: 'Gender',
        outcome: 'PASS',
        studentValue: sGender,
        requiredValue: reqGenderStr,
        reason:
          criteria.genders.length === 1 && criteria.genders[0] === 'female'
            ? translateKey('matcher.gender_girls_met', lang)
            : translateKey('matcher.gender_met', lang, { allowed: reqGenderStr })
      });
    } else {
      pushCheck({
        key: 'gender',
        label: 'Gender',
        outcome: 'FAIL',
        studentValue: sGender,
        requiredValue: reqGenderStr,
        reason: translateKey('matcher.gender_failed', lang, { allowed: reqGenderStr })
      });
    }
  }

  // 6. Social Category
  if (criteria.categories && criteria.categories.length > 0) {
    const sCat = profile.category || '';
    const reqCatStr = criteria.categories.join(', ');
    if (!sCat || sCat === 'prefer_not_to_say') {
      pushCheck({
        key: 'category',
        label: 'Social category',
        outcome: 'UNKNOWN',
        studentValue: sCat === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not specified',
        requiredValue: reqCatStr,
        reason: translateKey('matcher.cat_not_selected', lang),
        missingField: 'Social category'
      });
    } else {
      const studentAliases = getCategoryAliases(sCat);
      const matched = studentAliases.some((a) => criteria.categories.includes(a as CategoryType));
      if (matched) {
        pushCheck({
          key: 'category',
          label: 'Social category',
          outcome: 'PASS',
          studentValue: sCat,
          requiredValue: reqCatStr,
          reason: translateKey('matcher.cat_met', lang, { category: sCat })
        });
      } else {
        pushCheck({
          key: 'category',
          label: 'Social category',
          outcome: 'FAIL',
          studentValue: sCat,
          requiredValue: reqCatStr,
          reason: translateKey('matcher.cat_failed', lang, { allowed: reqCatStr, category: sCat })
        });
      }
    }
  }

  // 7. Minority Community
  if (criteria.minorityCommunities && criteria.minorityCommunities.length > 0) {
    const sMin = profile.minorityCommunity || '';
    const reqMinStr = criteria.minorityCommunities.join(', ');
    if (!sMin || sMin === 'prefer_not_to_say') {
      pushCheck({
        key: 'minority',
        label: 'Minority community',
        outcome: 'UNKNOWN',
        studentValue: sMin === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not specified',
        requiredValue: reqMinStr,
        reason: `Restricted to notified minority communities (${reqMinStr}); confirm your community in profile.`,
        missingField: 'Minority community'
      });
    } else if (sMin === 'none') {
      pushCheck({
        key: 'minority',
        label: 'Minority community',
        outcome: 'FAIL',
        studentValue: 'None (Non-minority)',
        requiredValue: reqMinStr,
        reason: `Restricted to notified minority communities (${reqMinStr}).`
      });
    } else if (criteria.minorityCommunities.includes(sMin)) {
      pushCheck({
        key: 'minority',
        label: 'Minority community',
        outcome: 'PASS',
        studentValue: sMin,
        requiredValue: reqMinStr,
        reason: `Minority community (${sMin}) is eligible.`
      });
    } else {
      pushCheck({
        key: 'minority',
        label: 'Minority community',
        outcome: 'FAIL',
        studentValue: sMin,
        requiredValue: reqMinStr,
        reason: `Restricted to ${reqMinStr} (your selection: ${sMin}).`
      });
    }
  }

  // 8. Annual Family Income
  if (typeof criteria.maxIncome === 'number' && criteria.maxIncome > 0) {
    const maxFormatted = `₹${formatNumber(criteria.maxIncome)}`;
    const exactIncome = profile.family?.annualIncome;
    const range = profile.family?.incomeRange || '';
    const isPreferNot = profile.family?.incomePreferNotToSay || range === 'prefer_not_to_say';

    if (isPreferNot) {
      pushCheck({
        key: 'income',
        label: 'Annual family income',
        outcome: 'UNKNOWN',
        studentValue: 'Prefer not to say',
        requiredValue: `≤ ${maxFormatted}`,
        reason: translateKey('matcher.income_not_entered', lang),
        missingField: 'Annual family income'
      });
    } else if (typeof exactIncome === 'number' && !Number.isNaN(exactIncome) && exactIncome >= 0) {
      const incFormatted = `₹${formatNumber(exactIncome)}`;
      if (exactIncome <= criteria.maxIncome) {
        pushCheck({
          key: 'income',
          label: 'Annual family income',
          outcome: 'PASS',
          studentValue: incFormatted,
          requiredValue: `≤ ${maxFormatted}`,
          reason: translateKey('matcher.income_met', lang, {
            income: formatNumber(exactIncome),
            max: formatNumber(criteria.maxIncome)
          })
        });
      } else {
        pushCheck({
          key: 'income',
          label: 'Annual family income',
          outcome: 'FAIL',
          studentValue: incFormatted,
          requiredValue: `≤ ${maxFormatted}`,
          reason: translateKey('matcher.income_failed', lang, {
            income: formatNumber(exactIncome),
            max: formatNumber(criteria.maxIncome)
          })
        });
      }
    } else if (range && INCOME_BRACKET_BOUNDS[range]) {
      const [bMin, bMax] = INCOME_BRACKET_BOUNDS[range]!;
      if (bMax <= criteria.maxIncome) {
        pushCheck({
          key: 'income',
          label: 'Annual family income',
          outcome: 'PASS',
          studentValue: range,
          requiredValue: `≤ ${maxFormatted}`,
          reason: `Income bracket (${range}) is within ${maxFormatted} limit.`
        });
      } else if (bMin > criteria.maxIncome) {
        pushCheck({
          key: 'income',
          label: 'Annual family income',
          outcome: 'FAIL',
          studentValue: range,
          requiredValue: `≤ ${maxFormatted}`,
          reason: `Income bracket (${range}) exceeds ${maxFormatted} annual limit.`
        });
      } else {
        pushCheck({
          key: 'income',
          label: 'Annual family income',
          outcome: 'UNKNOWN',
          studentValue: range,
          requiredValue: `≤ ${maxFormatted}`,
          reason: `Selected bracket (${range}) spans above and below ${maxFormatted}; enter exact annual income to confirm.`,
          missingField: 'Exact annual family income'
        });
      }
    } else {
      pushCheck({
        key: 'income',
        label: 'Annual family income',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: `≤ ${maxFormatted}`,
        reason: translateKey('matcher.income_not_entered', lang),
        missingField: 'Annual family income'
      });
    }
  }

  // 9. Merit: Percentage / CGPA / Entrance Exam & Rank
  const scale = profile.education?.lastExamScale;
  const pct10 = profile.education?.percentageClass10 ?? null;
  const pct12 = profile.education?.percentageClass12 ?? null;
  const pctLatest =
    profile.education?.lastExamPercentage ??
    convertMarksToPercentage(profile.education?.currentMarksOrCGPA, scale);

  if (typeof criteria.minPercentage === 'number' && criteria.minPercentage > 0) {
    const reqPct = criteria.minPercentage;
    const basis = criteria.percentageBasis || 'any';
    let studentPct: number | null = null;
    let basisLabel = 'Latest exam %';
    let missingName = 'Last qualifying exam marks';

    if (basis === 'class10') {
      studentPct = pct10;
      basisLabel = 'Class 10 marks';
      missingName = 'Class 10 percentage';
    } else if (basis === 'class12') {
      studentPct = pct12;
      basisLabel = 'Class 12 marks';
      missingName = 'Class 12 percentage';
    } else if (basis === 'latest') {
      studentPct = pctLatest;
      basisLabel = 'Last exam marks';
      missingName = 'Last qualifying exam percentage/CGPA';
    } else {
      const candidates = [pctLatest, pct12, pct10].filter(
        (v): v is number => typeof v === 'number' && v > 0
      );
      studentPct = candidates.length > 0 ? Math.max(...candidates) : null;
      basisLabel = 'Qualifying exam marks';
      missingName = 'Qualifying exam marks (Class 10 / 12 / Latest)';
    }

    if (studentPct == null || studentPct <= 0) {
      pushCheck({
        key: 'minPercentage',
        label: basisLabel,
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: `≥ ${reqPct}%`,
        reason: `Minimum ${reqPct}% marks required (${basisLabel.toLowerCase()} not entered).`,
        missingField: missingName
      });
    } else if (studentPct >= reqPct) {
      pushCheck({
        key: 'minPercentage',
        label: basisLabel,
        outcome: 'PASS',
        studentValue: `${studentPct}%`,
        requiredValue: `≥ ${reqPct}%`,
        reason: `${basisLabel} (${studentPct}%) meets the ${reqPct}% minimum.`
      });
    } else {
      pushCheck({
        key: 'minPercentage',
        label: basisLabel,
        outcome: 'FAIL',
        studentValue: `${studentPct}%`,
        requiredValue: `≥ ${reqPct}%`,
        reason: `${basisLabel} (${studentPct}%) is below the required ${reqPct}% cutoff.`
      });
    }
  } else if (typeof criteria.minCGPA === 'number' && criteria.minCGPA > 0) {
    const studentCgpa = convertMarksToCGPA10(
      profile.education?.currentMarksOrCGPA ?? profile.education?.lastExamPercentage,
      scale
    );
    if (studentCgpa == null || studentCgpa <= 0) {
      pushCheck({
        key: 'minCGPA',
        label: 'Academic CGPA',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: `≥ ${criteria.minCGPA.toFixed(1)} CGPA`,
        reason: translateKey('matcher.cgpa_needed', lang, { req: criteria.minCGPA }),
        missingField: 'Latest exam marks / CGPA'
      });
    } else if (studentCgpa >= criteria.minCGPA) {
      pushCheck({
        key: 'minCGPA',
        label: 'Academic CGPA',
        outcome: 'PASS',
        studentValue: `${studentCgpa.toFixed(2)}`,
        requiredValue: `≥ ${criteria.minCGPA.toFixed(2)}`,
        reason: translateKey('matcher.cgpa_met', lang, {
          score: studentCgpa.toFixed(2),
          req: criteria.minCGPA.toFixed(2)
        })
      });
    } else {
      pushCheck({
        key: 'minCGPA',
        label: 'Academic CGPA',
        outcome: 'FAIL',
        studentValue: `${studentCgpa.toFixed(2)}`,
        requiredValue: `≥ ${criteria.minCGPA.toFixed(2)}`,
        reason: translateKey('matcher.cgpa_failed', lang, {
          score: studentCgpa.toFixed(2),
          req: criteria.minCGPA
        })
      });
    }
  } else if (criteria.meritBased && !criteria.entranceExamRequired && criteria.maxRank == null) {
    // Merit-based scheme with unspecified/variable marks requirement: student must still supply marks (and reviewed check handles unmodeled cutoff)
    const hasAnyMarks = Boolean(pctLatest || pct12 || pct10);
    if (!hasAnyMarks) {
      pushCheck({
        key: 'meritMarks',
        label: 'Academic merit marks',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: 'Merit-based selection',
        reason: 'Merit-based scholarship: enter your qualifying exam marks to check competitiveness.',
        missingField: 'Last qualifying exam percentage/CGPA'
      });
    }
  }

  // Entrance Exam & Rank
  if (criteria.entranceExamRequired) {
    const allowedExams = criteria.entranceExamRequired.split('|').map((x) => x.trim().toLowerCase());
    const studentExam = (profile.education?.entranceExamName || '').trim();
    const reqLabel = criteria.entranceExamRequired.replace(/\|/g, ' / ');

    if (!studentExam) {
      pushCheck({
        key: 'entranceExam',
        label: 'Entrance exam',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: reqLabel,
        reason: `Requires ${reqLabel} qualification.`,
        missingField: 'Entrance exam details'
      });
    } else if (studentExam === 'none') {
      pushCheck({
        key: 'entranceExam',
        label: 'Entrance exam',
        outcome: 'FAIL',
        studentValue: 'None',
        requiredValue: reqLabel,
        reason: `Requires qualifying ${reqLabel}; profile indicates no entrance exam.`
      });
    } else if (
      allowedExams.includes('others') ||
      allowedExams.includes(studentExam.toLowerCase())
    ) {
      pushCheck({
        key: 'entranceExam',
        label: 'Entrance exam',
        outcome: 'PASS',
        studentValue: studentExam,
        requiredValue: reqLabel,
        reason: `Entrance exam (${studentExam}) meets scheme requirement.`
      });
    } else {
      pushCheck({
        key: 'entranceExam',
        label: 'Entrance exam',
        outcome: 'FAIL',
        studentValue: studentExam,
        requiredValue: reqLabel,
        reason: `Requires ${reqLabel} (profile lists ${studentExam}).`
      });
    }
  }

  if (typeof criteria.maxRank === 'number' || typeof criteria.minRank === 'number') {
    const rank = profile.education?.entranceExamRank;
    const reqRange =
      criteria.minRank != null && criteria.maxRank != null
        ? `Rank ${criteria.minRank}–${criteria.maxRank}`
        : criteria.maxRank != null
          ? `Rank ≤ ${criteria.maxRank}`
          : `Rank ≥ ${criteria.minRank}`;

    if (typeof rank !== 'number' || Number.isNaN(rank) || rank <= 0) {
      pushCheck({
        key: 'entranceRank',
        label: 'Entrance exam rank / score',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: reqRange,
        reason: `Requires ${reqRange}.`,
        missingField: 'Entrance exam rank / score'
      });
    } else {
      const minOk = criteria.minRank == null || rank >= criteria.minRank;
      const maxOk = criteria.maxRank == null || rank <= criteria.maxRank;
      if (minOk && maxOk) {
        pushCheck({
          key: 'entranceRank',
          label: 'Entrance exam rank / score',
          outcome: 'PASS',
          studentValue: String(rank),
          requiredValue: reqRange,
          reason: `Rank/score (${rank}) satisfies ${reqRange}.`
        });
      } else {
        pushCheck({
          key: 'entranceRank',
          label: 'Entrance exam rank / score',
          outcome: 'FAIL',
          studentValue: String(rank),
          requiredValue: reqRange,
          reason: `Rank/score (${rank}) is outside required range (${reqRange}).`
        });
      }
    }
  }

  // 10. Age check on ageReferenceDate || deadline || referenceDate
  if (typeof criteria.minAge === 'number' || typeof criteria.maxAge === 'number') {
    const dob = (profile.personal?.dob || '').trim();
    const minA = criteria.minAge ?? 0;
    const maxA = criteria.maxAge ?? 99;
    const ageRangeLabel =
      criteria.minAge != null && criteria.maxAge != null
        ? `${criteria.minAge}–${criteria.maxAge} years`
        : criteria.maxAge != null
          ? `Up to ${criteria.maxAge} years`
          : `At least ${criteria.minAge} years`;

    if (!dob) {
      pushCheck({
        key: 'age',
        label: 'Age limit',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: ageRangeLabel,
        reason: 'Date of birth is required to verify age eligibility.',
        missingField: 'Date of birth'
      });
    } else {
      const ageRefSource =
        criteria.ageReferenceDate ||
        (hasIsoDeadline ? scholarship.deadline : undefined);
      const ageRefDate = ageRefSource ? new Date(ageRefSource) : now;
      const validAgeRef = Number.isNaN(ageRefDate.getTime()) ? now : ageRefDate;
      const age = computeAgeOnDate(dob, validAgeRef);

      if (age == null) {
        pushCheck({
          key: 'age',
          label: 'Age limit',
          outcome: 'UNKNOWN',
          studentValue: dob,
          requiredValue: ageRangeLabel,
          reason: 'Invalid date of birth format.',
          missingField: 'Date of birth'
        });
      } else if (age >= minA && age <= maxA) {
        pushCheck({
          key: 'age',
          label: 'Age limit',
          outcome: 'PASS',
          studentValue: `${age} years`,
          requiredValue: ageRangeLabel,
          reason: `Age (${formatNumber(age)} yrs) is within ${ageRangeLabel}.`
        });
      } else {
        pushCheck({
          key: 'age',
          label: 'Age limit',
          outcome: 'FAIL',
          studentValue: `${age} years`,
          requiredValue: ageRangeLabel,
          reason: `Age (${formatNumber(age)} yrs) is outside required range (${ageRangeLabel}).`
        });
      }
    }
  }

  // 11. Institute Type & Area
  if (criteria.instituteTypes && criteria.instituteTypes.length > 0) {
    const instType = profile.education?.instituteType || '';
    const reqInstStr = criteria.instituteTypes.join(', ');
    if (!instType) {
      pushCheck({
        key: 'instituteType',
        label: 'Institution type',
        outcome: 'UNKNOWN',
        studentValue: 'Not specified',
        requiredValue: reqInstStr,
        reason: `Requires enrollment in a ${reqInstStr} institution.`,
        missingField: 'Institution type (Govt / Aided / Private)'
      });
    } else if (criteria.instituteTypes.includes(instType)) {
      pushCheck({
        key: 'instituteType',
        label: 'Institution type',
        outcome: 'PASS',
        studentValue: instType,
        requiredValue: reqInstStr,
        reason: `Institution type (${instType}) qualifies.`
      });
    } else {
      pushCheck({
        key: 'instituteType',
        label: 'Institution type',
        outcome: 'FAIL',
        studentValue: instType,
        requiredValue: reqInstStr,
        reason: `Restricted to ${reqInstStr} institutions (your institution: ${instType}).`
      });
    }
  }

  if (criteria.areas && criteria.areas.length > 0) {
    const sArea = profile.domicile?.area || '';
    const reqAreaStr = criteria.areas.join(', ');
    if (!sArea || sArea === 'prefer_not_to_say') {
      pushCheck({
        key: 'area',
        label: 'Area (Rural / Urban)',
        outcome: 'UNKNOWN',
        studentValue: sArea === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not specified',
        requiredValue: reqAreaStr,
        reason: `Requires ${reqAreaStr} area residence/background.`,
        missingField: 'Area (Rural / Urban)'
      });
    } else if (criteria.areas.includes(sArea)) {
      pushCheck({
        key: 'area',
        label: 'Area (Rural / Urban)',
        outcome: 'PASS',
        studentValue: sArea,
        requiredValue: reqAreaStr,
        reason: `Area (${sArea}) matches scheme requirement.`
      });
    } else {
      pushCheck({
        key: 'area',
        label: 'Area (Rural / Urban)',
        outcome: 'FAIL',
        studentValue: sArea,
        requiredValue: reqAreaStr,
        reason: `Restricted to ${reqAreaStr} area applicants.`
      });
    }
  }

  // 12. Special Criteria (All tri-state: 'yes' | 'no' | 'prefer_not_to_say' | '')
  const checkTriStateSpecial = (
    key: string,
    label: string,
    answer: unknown,
    missingField: string,
    passMsg: string,
    failMsg: string
  ): CriterionOutcome => {
    const tri = normalizeTriState(answer);
    if (tri === 'yes') {
      pushCheck({
        key,
        label,
        outcome: 'PASS',
        studentValue: 'Yes',
        requiredValue: 'Yes',
        reason: passMsg
      });
      return 'PASS';
    }
    if (tri === 'no') {
      pushCheck({
        key,
        label,
        outcome: 'FAIL',
        studentValue: 'No',
        requiredValue: 'Yes',
        reason: failMsg
      });
      return 'FAIL';
    }
    pushCheck({
      key,
      label,
      outcome: 'UNKNOWN',
      studentValue: tri === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not answered',
      requiredValue: 'Yes',
      reason: `Requires confirming "${label}" in your profile.`,
      missingField
    });
    return 'UNKNOWN';
  };

  if (criteria.requiresDisability) {
    const disAnswer = normalizeTriState(profile.special?.hasDisability);
    const minDisPct = criteria.minDisabilityPercentage ?? 40;
    if (disAnswer === 'no') {
      pushCheck({
        key: 'disability',
        label: 'Person with disability (PwD)',
        outcome: 'FAIL',
        studentValue: 'No',
        requiredValue: `Yes (≥ ${minDisPct}%)`,
        reason: translateKey('matcher.pwd_failed', lang)
      });
    } else if (disAnswer !== 'yes') {
      pushCheck({
        key: 'disability',
        label: 'Person with disability (PwD)',
        outcome: 'UNKNOWN',
        studentValue: disAnswer === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not answered',
        requiredValue: `Yes (≥ ${minDisPct}%)`,
        reason: `Requires benchmark disability (≥ ${minDisPct}%). Confirm PwD status in profile.`,
        missingField: 'Disability status'
      });
    } else {
      const sDisPct = profile.special?.disabilityPercentage;
      if (typeof sDisPct !== 'number' || Number.isNaN(sDisPct) || sDisPct <= 0) {
        pushCheck({
          key: 'disability',
          label: 'Disability percentage',
          outcome: 'UNKNOWN',
          studentValue: 'Yes (% not entered)',
          requiredValue: `≥ ${minDisPct}%`,
          reason: `Requires at least ${minDisPct}% certified disability; enter your percentage in profile.`,
          missingField: 'Disability percentage'
        });
      } else if (sDisPct >= minDisPct) {
        pushCheck({
          key: 'disability',
          label: 'Disability percentage',
          outcome: 'PASS',
          studentValue: `${sDisPct}%`,
          requiredValue: `≥ ${minDisPct}%`,
          reason: `${translateKey('matcher.pwd_met', lang)} (${sDisPct}% ≥ ${minDisPct}%).`
        });
      } else {
        pushCheck({
          key: 'disability',
          label: 'Disability percentage',
          outcome: 'FAIL',
          studentValue: `${sDisPct}%`,
          requiredValue: `≥ ${minDisPct}%`,
          reason: `Disability percentage (${sDisPct}%) is below the ${minDisPct}% benchmark requirement.`
        });
      }
    }
  }

  if (criteria.requiresSingleGirlChild) {
    if (profile.personal?.gender === 'male') {
      pushCheck({
        key: 'singleGirlChild',
        label: 'Single girl child',
        outcome: 'FAIL',
        studentValue: 'Male',
        requiredValue: 'Female single girl child',
        reason: translateKey('matcher.sgc_failed', lang)
      });
    } else {
      checkTriStateSpecial(
        'singleGirlChild',
        'Single girl child',
        profile.special?.isSingleGirlChild,
        'Single girl child status',
        translateKey('matcher.sgc_met', lang),
        translateKey('matcher.sgc_failed', lang)
      );
    }
  }

  if (criteria.requiresKanyashree) {
    checkTriStateSpecial(
      'kanyashree',
      'Kanyashree registration',
      profile.special?.isKanyashreeBeneficiary,
      'Kanyashree beneficiary status',
      translateKey('matcher.kanya_met', lang),
      translateKey('matcher.kanya_failed', lang)
    );
  }

  if (criteria.requiresOrphan) {
    checkTriStateSpecial(
      'orphan',
      'Orphan / Loss of parents',
      profile.special?.isOrphan,
      'Orphan status',
      translateKey('matcher.orphan_met', lang),
      translateKey('matcher.orphan_failed', lang)
    );
  }

  if (criteria.requiresDefenceWard) {
    const defenceVal =
      profile.special?.isDefenceWard ||
      (profile.special?.isArmedForcesOrPoliceWard ? 'yes' : '');
    checkTriStateSpecial(
      'defenceWard',
      'Defence / Police / Paramilitary ward',
      defenceVal,
      'Defence / Police ward status',
      translateKey('matcher.armed_met', lang),
      translateKey('matcher.armed_failed', lang)
    );
  }

  if (criteria.requiresFreedomFighterWard) {
    checkTriStateSpecial(
      'freedomFighterWard',
      'Freedom fighter ward',
      profile.special?.isFreedomFighterWard,
      'Freedom fighter ward status',
      'Eligible as ward of a freedom fighter.',
      'Restricted to wards/dependents of freedom fighters.'
    );
  }

  if (criteria.requiresFirstGen) {
    checkTriStateSpecial(
      'firstGen',
      'First-generation learner',
      profile.special?.isFirstGenLearner,
      'First-generation learner status',
      'First-generation learner status confirmed.',
      'Restricted to first-generation college/school learners.'
    );
  }

  if (criteria.requiresOccupation && criteria.requiresOccupation.length > 0) {
    const reqOccStr = criteria.requiresOccupation.join(', ');
    const occAnswer = normalizeTriState(
      profile.special?.isCoveredOccupationWard ||
      (profile.special?.isRailwayOrBeediWorkerWard ? 'yes' : '')
    );
    const parentOcc = profile.special?.parentOccupation || '';

    if (occAnswer === 'no' || parentOcc === 'none') {
      pushCheck({
        key: 'occupation',
        label: 'Parent occupation',
        outcome: 'FAIL',
        studentValue: 'Not in covered occupation',
        requiredValue: reqOccStr,
        reason: `Restricted to children of ${reqOccStr} workers.`
      });
    } else if (occAnswer !== 'yes') {
      pushCheck({
        key: 'occupation',
        label: 'Parent occupation',
        outcome: 'UNKNOWN',
        studentValue: occAnswer === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not answered',
        requiredValue: reqOccStr,
        reason: `Restricted to wards of ${reqOccStr} workers. Confirm parent occupation in profile.`,
        missingField: 'Parent covered occupation'
      });
    } else if (!parentOcc) {
      pushCheck({
        key: 'occupation',
        label: 'Parent occupation type',
        outcome: 'UNKNOWN',
        studentValue: 'Yes (type not selected)',
        requiredValue: reqOccStr,
        reason: `Select specific parent occupation (${reqOccStr}) in profile.`,
        missingField: 'Parent occupation category'
      });
    } else if (criteria.requiresOccupation.includes(parentOcc)) {
      pushCheck({
        key: 'occupation',
        label: 'Parent occupation',
        outcome: 'PASS',
        studentValue: parentOcc,
        requiredValue: reqOccStr,
        reason: `Parent occupation (${parentOcc}) is covered by this scheme.`
      });
    } else {
      pushCheck({
        key: 'occupation',
        label: 'Parent occupation',
        outcome: 'FAIL',
        studentValue: parentOcc,
        requiredValue: reqOccStr,
        reason: `Restricted to wards of ${reqOccStr} workers (profile lists ${parentOcc}).`
      });
    }
  }

  if (criteria.requiresBpl) {
    checkTriStateSpecial(
      'bpl',
      'BPL / Ration category',
      profile.special?.isBplOrRation,
      'BPL / Ration status',
      'BPL / Ration family eligibility confirmed.',
      'Requires BPL / eligible ration card category.'
    );
  }

  if (criteria.requiresHosteller) {
    checkTriStateSpecial(
      'hosteller',
      'Hosteller status',
      profile.special?.isHosteller,
      'Hosteller status',
      'Hosteller status confirmed.',
      'Restricted to students residing in recognized hostels.'
    );
  }

  if (criteria.requiresSportsperson) {
    checkTriStateSpecial(
      'sportsperson',
      'Sportsperson achievement',
      profile.special?.isSportsperson,
      'Sportsperson status',
      translateKey('matcher.sports_met', lang),
      translateKey('matcher.sports_failed', lang)
    );
  }

  if (criteria.notReceivingOtherScholarship) {
    const otherSch = normalizeTriState(profile.education?.receivingOtherScholarship);
    if (otherSch === 'no') {
      pushCheck({
        key: 'otherScholarship',
        label: 'Not receiving another scholarship',
        outcome: 'PASS',
        studentValue: 'No other scholarship',
        requiredValue: 'No overlapping scholarship',
        reason: 'Not currently receiving any conflicting scholarship.'
      });
    } else if (otherSch === 'yes') {
      pushCheck({
        key: 'otherScholarship',
        label: 'Not receiving another scholarship',
        outcome: 'FAIL',
        studentValue: 'Already receiving another scholarship',
        requiredValue: 'No overlapping scholarship',
        reason: 'Scheme does not allow holding another scholarship simultaneously.'
      });
    } else {
      pushCheck({
        key: 'otherScholarship',
        label: 'Other scholarship status',
        outcome: 'UNKNOWN',
        studentValue: otherSch === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not answered',
        requiredValue: 'Not receiving another scholarship',
        reason: 'Confirm whether you currently receive another scholarship.',
        missingField: 'Other scholarship status'
      });
    }
  }

  // 13. Scheme Criteria Completeness (reviewed flag)
  const criteriaIncomplete = !criteria.reviewed;
  if (criteriaIncomplete) {
    const incompleteDesc =
      (criteria.incompleteReasons && criteria.incompleteReasons.length > 0
        ? criteria.incompleteReasons.join('; ')
        : 'Additional eligibility conditions apply on the official portal.');
    pushCheck({
      key: 'reviewed',
      label: 'Additional portal conditions',
      outcome: 'UNKNOWN',
      studentValue: 'Manual check needed',
      requiredValue: 'Verify on official portal',
      reason: incompleteDesc
    });
  }

  // Summarize results
  const failedChecks = checks.filter((c) => c.outcome === 'FAIL');
  const unknownChecks = checks.filter((c) => c.outcome === 'UNKNOWN');
  const passedChecks = checks.filter((c) => c.outcome === 'PASS');

  const reasons = passedChecks.map((c) => c.reason);
  const disqualifications = failedChecks.map((c) => c.reason);
  const missingRequirements = Array.from(
    new Set(
      unknownChecks
        .map((c) => c.missingField || c.reason)
        .filter((x): x is string => Boolean(x))
    )
  );

  const totalApplicableRules = checks.length;
  const matchedRulesCount = passedChecks.length;

  let group: EligibilityGroup;
  let status: MatchResultStatus;
  let summaryReason = '';
  let matchPercentage = 0;

  if (failedChecks.length > 0) {
    // STRICT RULE: Any single failed criterion puts scheme in NOT ELIGIBLE
    group = 'not_eligible';
    status = 'Not eligible';
    summaryReason = failedChecks[0].reason;
    const passRatio = totalApplicableRules > 0 ? matchedRulesCount / totalApplicableRules : 0;
    matchPercentage = isExpiredOrClosed ? 0 : Math.round(passRatio * 70);
  } else if (unknownChecks.length > 0 || checks.length === 0) {
    // Zero FAIL, at least one UNKNOWN (missing profile field OR unreviewed scheme)
    group = 'almost_eligible';
    const hasMissingProfileField = unknownChecks.some((c) => Boolean(c.missingField));
    if (criteriaIncomplete && !hasMissingProfileField) {
      status = "Can't tell - check official site";
    } else if (hasMissingProfileField) {
      status = 'Possibly eligible (check conditions)';
    } else {
      status = "Can't tell - check official site";
    }
    summaryReason = unknownChecks[0]?.reason || translateKey('matcher.general_criteria', lang);
    const knownCount = passedChecks.length;
    matchPercentage =
      totalApplicableRules > 0
        ? Math.max(35, Math.min(89, Math.round((knownCount / totalApplicableRules) * 90)))
        : 50;
  } else {
    // Strictly ELIGIBLE: zero FAIL, zero UNKNOWN, at least 1 PASS, active & reviewed
    group = 'eligible';
    status = 'Likely eligible';
    matchPercentage = 100;
    summaryReason =
      reasons.length > 0 ? reasons.slice(0, 2).join(' ') : translateKey('matcher.all_criteria_met', lang);
  }

  return {
    scholarshipId: scholarship.id,
    status,
    group,
    matchPercentage,
    isExpiredOrClosed,
    criteriaIncomplete,
    summaryReason,
    criteriaChecks: checks,
    missingRequirements,
    eligibleReasons: reasons,
    disqualificationReasons: disqualifications,
    reasons,
    disqualifications,
    matchedRulesCount,
    totalApplicableRules
  };
}

/**
 * Calculates document readiness for a given scholarship based on the student's checklist.
 */
export function getDocumentReadiness(
  scholarship: Scholarship,
  checklist: Record<string, { hasDocument: boolean }>
): {
  readyDocuments: string[];
  missingDocuments: string[];
  readinessPercentage: number;
} {
  const ready: string[] = [];
  const missing: string[] = [];

  const docs = scholarship.documentsRequired || [];
  if (docs.length === 0) {
    return { readyDocuments: [], missingDocuments: [], readinessPercentage: 100 };
  }

  docs.forEach((docText) => {
    const id = mapDocumentNameToId(docText);
    if (id && checklist[id]?.hasDocument) {
      ready.push(docText);
    } else {
      missing.push(docText);
    }
  });

  const percentage = Math.round((ready.length / docs.length) * 100);

  return {
    readyDocuments: ready,
    missingDocuments: missing,
    readinessPercentage: percentage
  };
}
