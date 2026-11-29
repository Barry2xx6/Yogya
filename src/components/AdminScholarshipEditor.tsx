import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Eye,
  Save,
  Send,
  Upload,
  Link2,
  AlertCircle,
  CheckCircle2,
  Calendar,
  FileText,
  X,
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react';
import {
  AreaType,
  CategoryType,
  CoveredOccupation,
  EducationLevel,
  InstituteType,
  LanguageCode,
  MinorityCommunity,
  ProviderType,
  PublishStatus,
  Scholarship,
  ScholarshipCriteria,
  ScholarshipMilestone,
  ScholarshipStatus
} from '../types';
import { AdminImageCropModal } from './AdminImageCropModal';
import { saveAdminScholarship, parseAmountValue } from '../services/adminService';
import { STANDARD_DOCUMENTS } from '../services/dataService';
import { normalizeScholarshipCriteria } from '../services/matcher';
import { getLocalizedText } from '../services/i18n';
import { StatusBadge } from './StatusBadge';

const PROVIDERS: ProviderType[] = ['Central', 'West Bengal', 'Private', 'Fellowship', 'Other'];
const PORTAL_STATUSES: ScholarshipStatus[] = [
  'OPEN',
  'CLOSED',
  'CHECK OFFICIAL SITE',
  'EXAM-CYCLE BASED',
  'RENEWAL ONLY',
  'DISCONTINUED'
];
const LEVELS: { value: EducationLevel; label: string }[] = [
  { value: 'school', label: 'Class 9–12 / School' },
  { value: 'diploma', label: 'Diploma / Polytechnic' },
  { value: 'UG', label: 'Undergraduate (UG)' },
  { value: 'PG', label: 'Postgraduate (PG)' },
  { value: 'research', label: 'PhD / Research' }
];
const CATEGORIES: CategoryType[] = ['General', 'EWS', 'OBC-NCL', 'OBC', 'SC', 'ST', 'EBC', 'DNT', 'minority'];
const MINORITIES: MinorityCommunity[] = ['Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Parsi'];
const INSTITUTE_TYPES: { value: InstituteType; label: string }[] = [
  { value: 'govt', label: 'Government' },
  { value: 'aided', label: 'Govt-Aided' },
  { value: 'private', label: 'Private' }
];
const AREA_TYPES: { value: AreaType; label: string }[] = [
  { value: 'rural', label: 'Rural' },
  { value: 'urban', label: 'Urban' }
];
const OCCUPATIONS: CoveredOccupation[] = ['construction', 'beedi', 'mining', 'sanitation', 'railway', 'artisan', 'cine'];
const GENDERS: { value: 'male' | 'female' | 'other'; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' }
];
const INDIAN_STATES_LIST = [
  'All India',
  'West Bengal',
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Gujarat',
  'Haryana',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh'
];

interface Props {
  initialScholarship: Scholarship | null;
  onCancel: () => void;
  onSaved: (saved: Scholarship) => void;
}

function toLocObj(val: Scholarship['description']): { en: string; hi: string; bn: string } {
  if (!val) return { en: '', hi: '', bn: '' };
  if (typeof val === 'string') return { en: val, hi: '', bn: '' };
  return {
    en: val.en || '',
    hi: val.hi || '',
    bn: val.bn || ''
  };
}

function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || `scheme-${Date.now()}`;
}

export const AdminScholarshipEditor: React.FC<Props> = ({
  initialScholarship,
  onCancel,
  onSaved
}) => {
  const isEditing = !!initialScholarship;

  const [id, setId] = useState(initialScholarship?.id || '');
  const [name, setName] = useState(initialScholarship?.name || '');
  const [provider, setProvider] = useState<ProviderType>(initialScholarship?.provider || 'Central');
  const [portalStatus, setPortalStatus] = useState<ScholarshipStatus>(initialScholarship?.status || 'OPEN');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initialScholarship?.publishStatus || 'Draft');
  const [featured, setFeatured] = useState<boolean>(!!initialScholarship?.featured);

  const [amountValue, setAmountValue] = useState<string>(() => {
    if (initialScholarship?.amountValue) return String(initialScholarship.amountValue);
    const parsed = parseAmountValue(initialScholarship?.amount);
    return parsed > 0 ? String(parsed) : '';
  });
  const [amountFrequency, setAmountFrequency] = useState<'per_year' | 'per_month' | 'one_time'>(
    initialScholarship?.amountFrequency || 'per_year'
  );
  const [amountLabel, setAmountLabel] = useState(initialScholarship?.amount || '');
  const [portalUrl, setPortalUrl] = useState(initialScholarship?.portalUrl || initialScholarship?.applyLink || '');

  // Localized texts
  const [activeLangTab, setActiveLangTab] = useState<LanguageCode>('en');
  const [description, setDescription] = useState(() => toLocObj(initialScholarship?.description));
  const [eligibilityText, setEligibilityText] = useState(() => toLocObj(initialScholarship?.eligibilityText));
  const [howToApply, setHowToApply] = useState(() => toLocObj(initialScholarship?.howToApply));

  // Image
  const [imageUrl, setImageUrl] = useState(initialScholarship?.imageUrl || '');
  const [imageExternalInput, setImageExternalInput] = useState('');
  const [imageUploadInfo, setImageUploadInfo] = useState<string | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);

  // Timeline
  const [startDate, setStartDate] = useState(initialScholarship?.timeline?.startDate || '');
  const [lastDate, setLastDate] = useState(
    initialScholarship?.timeline?.lastDate || initialScholarship?.deadline || ''
  );
  const [verificationDate, setVerificationDate] = useState(
    initialScholarship?.timeline?.verificationDate || ''
  );
  const [resultDate, setResultDate] = useState(initialScholarship?.timeline?.resultDate || '');
  const [milestones, setMilestones] = useState<ScholarshipMilestone[]>(
    initialScholarship?.timeline?.milestones || []
  );

  // Structured Eligibility & Canonical Criteria
  const rules = initialScholarship?.structuredRules || {};
  const initCriteria = initialScholarship ? normalizeScholarshipCriteria(initialScholarship) : null;

  const [allowedLevels, setAllowedLevels] = useState<EducationLevel[]>(
    initCriteria?.levels || initialScholarship?.level || rules.allowedLevels || ['UG']
  );
  const [schoolClassesText, setSchoolClassesText] = useState<string>(
    initCriteria?.schoolClasses?.join(', ') || rules.schoolClasses?.join(', ') || ''
  );
  const [coursesText, setCoursesText] = useState<string>(
    initCriteria?.courses?.join(', ') || rules.allowedCourses?.join(', ') || ''
  );
  const [percentageBasis, setPercentageBasis] = useState<'class10' | 'class12' | 'latest' | 'any'>(
    initCriteria?.percentageBasis || 'latest'
  );
  const [minPct10, setMinPct10] = useState(
    rules.minPercentageClass10
      ? String(rules.minPercentageClass10)
      : initCriteria?.percentageBasis === 'class10' && initCriteria.minPercentage
      ? String(initCriteria.minPercentage)
      : ''
  );
  const [minPct12, setMinPct12] = useState(
    rules.minPercentageClass12
      ? String(rules.minPercentageClass12)
      : initCriteria?.percentageBasis !== 'class10' && initCriteria?.minPercentage
      ? String(initCriteria.minPercentage)
      : ''
  );
  const [minCGPA, setMinCGPA] = useState(
    initCriteria?.minCGPA != null ? String(initCriteria.minCGPA) : rules.minCGPA ? String(rules.minCGPA) : ''
  );
  const [entranceExamRequired, setEntranceExamRequired] = useState(
    initCriteria?.entranceExamRequired || rules.entranceExamRequired || ''
  );
  const [minRank, setMinRank] = useState(
    initCriteria?.minRank != null ? String(initCriteria.minRank) : rules.minRank ? String(rules.minRank) : ''
  );
  const [maxRank, setMaxRank] = useState(
    initCriteria?.maxRank != null ? String(initCriteria.maxRank) : rules.maxRank ? String(rules.maxRank) : ''
  );
  const [maxIncome, setMaxIncome] = useState(
    initCriteria?.maxIncome != null ? String(initCriteria.maxIncome) : rules.maxAnnualIncome ? String(rules.maxAnnualIncome) : ''
  );
  const [allowedCategories, setAllowedCategories] = useState<CategoryType[]>(
    initCriteria?.categories || rules.allowedCategories || []
  );
  const [allowedMinorities, setAllowedMinorities] = useState<MinorityCommunity[]>(
    initCriteria?.minorityCommunities || rules.allowedMinorities || []
  );
  const [allowedGenders, setAllowedGenders] = useState<('male' | 'female' | 'other')[]>(
    initCriteria?.genders || rules.allowedGenders || []
  );
  const [requiresWbDomicile, setRequiresWbDomicile] = useState<boolean>(!!rules.requiresWestBengalDomicile);
  const [allowedStates, setAllowedStates] = useState<string[]>(
    initCriteria
      ? initCriteria.states === 'all'
        ? ['All India']
        : initCriteria.states
      : rules.allowedStates || (rules.requiresWestBengalDomicile ? ['West Bengal'] : ['All India'])
  );
  const [allowedInstituteTypes, setAllowedInstituteTypes] = useState<InstituteType[]>(
    initCriteria?.instituteTypes || rules.allowedInstituteTypes || []
  );
  const [allowedAreas, setAllowedAreas] = useState<AreaType[]>(initCriteria?.areas || []);
  const [minAge, setMinAge] = useState(
    initCriteria?.minAge != null ? String(initCriteria.minAge) : rules.minAge ? String(rules.minAge) : ''
  );
  const [maxAge, setMaxAge] = useState(
    initCriteria?.maxAge != null ? String(initCriteria.maxAge) : rules.maxAge ? String(rules.maxAge) : ''
  );
  const [ageReferenceDate, setAgeReferenceDate] = useState(initCriteria?.ageReferenceDate || '');
  const [requiresDisability, setRequiresDisability] = useState<boolean>(
    !!(initCriteria?.requiresDisability ?? rules.requiresDisability)
  );
  const [minDisabilityPct, setMinDisabilityPct] = useState(
    initCriteria?.minDisabilityPercentage != null
      ? String(initCriteria.minDisabilityPercentage)
      : rules.minDisabilityPercentage
      ? String(rules.minDisabilityPercentage)
      : '40'
  );
  const [requiresSingleGirlChild, setRequiresSingleGirlChild] = useState<boolean>(
    !!(initCriteria?.requiresSingleGirlChild ?? rules.requiresSingleGirlChild)
  );
  const [requiresKanyashree, setRequiresKanyashree] = useState<boolean>(
    !!(initCriteria?.requiresKanyashree ?? rules.requiresKanyashreeBeneficiary)
  );
  const [requiresOrphan, setRequiresOrphan] = useState<boolean>(
    !!(initCriteria?.requiresOrphan ?? rules.requiresOrphan)
  );
  const [requiresArmedForces, setRequiresArmedForces] = useState<boolean>(
    !!(initCriteria?.requiresDefenceWard ?? rules.requiresArmedForcesWard)
  );
  const [requiresFreedomFighterWard, setRequiresFreedomFighterWard] = useState<boolean>(
    !!(initCriteria?.requiresFreedomFighterWard ?? rules.requiresFreedomFighterWard)
  );
  const [requiresFirstGen, setRequiresFirstGen] = useState<boolean>(
    !!(initCriteria?.requiresFirstGen ?? rules.requiresFirstGen)
  );
  const [requiresBpl, setRequiresBpl] = useState<boolean>(
    !!(initCriteria?.requiresBpl ?? rules.requiresBpl)
  );
  const [requiresHosteller, setRequiresHosteller] = useState<boolean>(
    !!(initCriteria?.requiresHosteller ?? rules.requiresHosteller)
  );
  const [requiresOccupations, setRequiresOccupations] = useState<CoveredOccupation[]>(
    initCriteria?.requiresOccupation || rules.requiresOccupation || []
  );
  const [requiresSportsperson, setRequiresSportsperson] = useState<boolean>(
    !!(initCriteria?.requiresSportsperson ?? rules.requiresSportsperson)
  );
  const [notReceivingOtherScholarship, setNotReceivingOtherScholarship] = useState<boolean>(
    !!(initCriteria?.notReceivingOtherScholarship ?? rules.notReceivingOtherScholarship)
  );
  const [meritBased, setMeritBased] = useState<boolean>(
    !!(initCriteria?.meritBased ?? rules.meritBased)
  );
  const [criteriaReviewed, setCriteriaReviewed] = useState<boolean>(
    initCriteria ? initCriteria.reviewed : true
  );
  const [incompleteReasonsText, setIncompleteReasonsText] = useState<string>(
    initCriteria?.incompleteReasons?.join('\n') || ''
  );

  // Documents
  const [documentsRequired, setDocumentsRequired] = useState<string[]>(
    initialScholarship?.documentsRequired || ['Class 10 marksheet', 'Income certificate', 'Bank passbook or cancelled cheque']
  );
  const [customDocInput, setCustomDocInput] = useState('');

  // Form State
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
  const [showStudentPreview, setShowStudentPreview] = useState(false);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleRequestLeave = () => {
    if (isDirty) {
      setShowUnsavedConfirm(true);
    } else {
      onCancel();
    }
  };

  const toggleItem = <T,>(arr: T[], val: T, setter: (next: T[]) => void) => {
    markDirty();
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setValidationErrors(['Image must be JPG, PNG, or WebP format.']);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setValidationErrors(['Image file size must be 2 MB or less before cropping.']);
      return;
    }
    setValidationErrors([]);
    setCropFile(file);
  };

  const handleApplyExternalImage = () => {
    const trimmed = imageExternalInput.trim();
    if (!trimmed) return;
    if (!/^https:\/\/.+/i.test(trimmed)) {
      setValidationErrors(['External image URL must start with https://']);
      return;
    }
    markDirty();
    setImageUrl(trimmed);
    setImageExternalInput('');
    setImageUploadInfo('Using external HTTPS image URL');
    setValidationErrors([]);
  };

  const addMilestone = () => {
    markDirty();
    setMilestones((prev) => [
      ...prev,
      { id: `ms-${Date.now()}`, title: '', date: '', note: '' }
    ]);
  };

  const updateMilestone = (idx: number, patch: Partial<ScholarshipMilestone>) => {
    markDirty();
    setMilestones((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const removeMilestone = (idx: number) => {
    markDirty();
    setMilestones((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveMilestone = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= milestones.length) return;
    markDirty();
    setMilestones((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const buildCandidateScholarship = (targetPublishStatus: PublishStatus): Scholarship => {
    const resolvedId = (id.trim() || slugifyId(name)).replace(/[^a-zA-Z0-9_-]/g, '-');
    const numericAmt = parseFloat(amountValue) || 0;
    const freqSuffix =
      amountFrequency === 'per_year'
        ? 'per year'
        : amountFrequency === 'per_month'
        ? 'per month'
        : 'one-time';
    const computedAmountText =
      amountLabel.trim() || `₹${numericAmt.toLocaleString('en-IN')} ${freqSuffix}`;

    const parsedCourses = coursesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedSchoolClasses = schoolClassesText
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n >= 1 && n <= 12);
    const parsedIncompleteReasons = incompleteReasonsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const resolvedStates: string[] | 'all' =
      allowedStates.length === 0 || allowedStates.includes('All India') ? 'all' : allowedStates;
    const pct10Val = minPct10 ? parseFloat(minPct10) : null;
    const pct12Val = minPct12 ? parseFloat(minPct12) : null;
    const canonicalMinPct = pct12Val ?? pct10Val ?? null;

    const structuredRules: Scholarship['structuredRules'] = {
      allowedLevels: allowedLevels.length > 0 ? allowedLevels : ['UG'],
      ...(parsedSchoolClasses.length > 0 ? { schoolClasses: parsedSchoolClasses } : {}),
      ...(parsedCourses.length > 0 ? { allowedCourses: parsedCourses } : {}),
      ...(pct10Val !== null ? { minPercentageClass10: pct10Val } : {}),
      ...(pct12Val !== null ? { minPercentageClass12: pct12Val } : {}),
      ...(minCGPA ? { minCGPA: parseFloat(minCGPA) } : {}),
      ...(entranceExamRequired.trim() ? { entranceExamRequired: entranceExamRequired.trim() } : {}),
      ...(minRank ? { minRank: parseInt(minRank, 10) } : {}),
      ...(maxRank ? { maxRank: parseInt(maxRank, 10) } : {}),
      ...(maxIncome ? { maxAnnualIncome: parseFloat(maxIncome) } : {}),
      ...(allowedCategories.length > 0 ? { allowedCategories } : {}),
      ...(allowedMinorities.length > 0 ? { allowedMinorities } : {}),
      ...(allowedGenders.length > 0 ? { allowedGenders } : {}),
      ...(requiresWbDomicile ? { requiresWestBengalDomicile: true } : {}),
      ...(resolvedStates !== 'all' ? { allowedStates: resolvedStates } : { allowedStates: ['All India'] }),
      ...(allowedInstituteTypes.length > 0 ? { allowedInstituteTypes } : {}),
      ...(minAge ? { minAge: parseInt(minAge, 10) } : {}),
      ...(maxAge ? { maxAge: parseInt(maxAge, 10) } : {}),
      ...(requiresDisability
        ? {
            requiresDisability: true,
            minDisabilityPercentage: parseInt(minDisabilityPct, 10) || 40
          }
        : {}),
      ...(requiresSingleGirlChild ? { requiresSingleGirlChild: true } : {}),
      ...(requiresKanyashree ? { requiresKanyashreeBeneficiary: true } : {}),
      ...(requiresOrphan ? { requiresOrphan: true } : {}),
      ...(requiresArmedForces ? { requiresArmedForcesWard: true } : {}),
      ...(requiresFreedomFighterWard ? { requiresFreedomFighterWard: true } : {}),
      ...(requiresFirstGen ? { requiresFirstGen: true } : {}),
      ...(requiresBpl ? { requiresBpl: true } : {}),
      ...(requiresHosteller ? { requiresHosteller: true } : {}),
      ...(requiresOccupations.length > 0 ? { requiresOccupation: requiresOccupations } : {}),
      ...(requiresSportsperson ? { requiresSportsperson: true } : {}),
      ...(notReceivingOtherScholarship ? { notReceivingOtherScholarship: true } : {}),
      meritBased,
      reviewed: criteriaReviewed
    };

    const criteria: ScholarshipCriteria = {
      levels: allowedLevels.length > 0 ? allowedLevels : ['UG'],
      ...(parsedSchoolClasses.length > 0 ? { schoolClasses: parsedSchoolClasses } : {}),
      courses: parsedCourses,
      states: resolvedStates,
      categories: allowedCategories,
      genders: allowedGenders,
      minorityCommunities: allowedMinorities,
      minPercentage: canonicalMinPct,
      percentageBasis,
      minCGPA: minCGPA ? parseFloat(minCGPA) : null,
      minRank: minRank ? parseInt(minRank, 10) : null,
      maxRank: maxRank ? parseInt(maxRank, 10) : null,
      entranceExamRequired: entranceExamRequired.trim() || null,
      maxIncome: maxIncome ? parseFloat(maxIncome) : null,
      minAge: minAge ? parseInt(minAge, 10) : null,
      maxAge: maxAge ? parseInt(maxAge, 10) : null,
      ageReferenceDate: ageReferenceDate.trim() || null,
      requiresDisability,
      minDisabilityPercentage: requiresDisability ? parseInt(minDisabilityPct, 10) || 40 : null,
      requiresSingleGirlChild,
      requiresOrphan,
      requiresDefenceWard: requiresArmedForces,
      requiresFreedomFighterWard,
      requiresFirstGen,
      requiresOccupation: requiresOccupations,
      requiresBpl,
      requiresHosteller,
      requiresKanyashree,
      requiresSportsperson,
      instituteTypes: allowedInstituteTypes,
      ...(allowedAreas.length > 0 ? { areas: allowedAreas } : {}),
      notReceivingOtherScholarship,
      meritBased,
      reviewed: criteriaReviewed,
      ...(parsedIncompleteReasons.length > 0 ? { incompleteReasons: parsedIncompleteReasons } : {})
    };

    return {
      id: resolvedId,
      name: name.trim(),
      provider,
      type: provider,
      level: allowedLevels.length > 0 ? allowedLevels : ['UG'],
      eligibilityText: {
        en: eligibilityText.en.trim(),
        hi: eligibilityText.hi.trim() || eligibilityText.en.trim(),
        bn: eligibilityText.bn.trim() || eligibilityText.en.trim()
      },
      structuredRules,
      criteria,
      documentsRequired,
      status: portalStatus,
      publishStatus: targetPublishStatus,
      featured,
      imageUrl: imageUrl.trim(),
      deadline: lastDate.trim(),
      timeline: {
        startDate: startDate.trim(),
        lastDate: lastDate.trim(),
        verificationDate: verificationDate.trim(),
        resultDate: resultDate.trim(),
        milestones: milestones.filter((m) => m.title.trim())
      },
      portalUrl: portalUrl.trim(),
      applyLink: portalUrl.trim(),
      amount: computedAmountText,
      amountValue: numericAmt,
      amountFrequency,
      description: {
        en: description.en.trim(),
        hi: description.hi.trim() || description.en.trim(),
        bn: description.bn.trim() || description.en.trim()
      },
      howToApply: {
        en: howToApply.en.trim(),
        hi: howToApply.hi.trim() || howToApply.en.trim(),
        bn: howToApply.bn.trim() || howToApply.en.trim()
      },
      isDeleted: !!initialScholarship?.isDeleted
    };
  };

  const validateForm = (): string[] => {
    const errs: string[] = [];
    if (name.trim().length < 3) {
      errs.push('Scholarship name must be at least 3 characters.');
    }
    const amtNum = parseFloat(amountValue);
    if (isNaN(amtNum) || amtNum <= 0) {
      errs.push('Numeric scholarship amount must be greater than 0.');
    }
    if (!portalUrl.trim()) {
      errs.push('Official HTTPS application link is required.');
    } else {
      try {
        const parsed = new URL(portalUrl.trim());
        if (parsed.protocol !== 'https:') {
          errs.push('Official application link must start with https://');
        }
      } catch {
        errs.push('Official application link must be a valid URL (e.g. https://scholarships.gov.in).');
      }
    }
    if (startDate && lastDate) {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(lastDate).getTime();
      if (!isNaN(startMs) && !isNaN(endMs) && endMs <= startMs) {
        errs.push('Deadline (Last Date) must be strictly after Start Date.');
      }
    }
    if (minAge && maxAge && parseInt(minAge, 10) > parseInt(maxAge, 10)) {
      errs.push('Minimum age cannot exceed maximum age.');
    }
    if (allowedLevels.length === 0) {
      errs.push('Select at least one target education level.');
    }
    if (!description.en.trim()) {
      errs.push('English description is required.');
    }
    if (!eligibilityText.en.trim()) {
      errs.push('English eligibility summary is required.');
    }
    return errs;
  };

  const handleSave = async (targetPublishStatus: PublishStatus) => {
    const errs = validateForm();
    if (errs.length > 0) {
      setValidationErrors(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setValidationErrors([]);
    setSaving(true);
    try {
      const candidate = buildCandidateScholarship(targetPublishStatus);
      const saved = await saveAdminScholarship(
        candidate,
        initialScholarship,
        isEditing
          ? targetPublishStatus === 'Published' && initialScholarship?.publishStatus !== 'Published'
            ? 'publish'
            : 'update'
          : targetPublishStatus === 'Published'
          ? 'publish'
          : 'create'
      );
      setIsDirty(false);
      onSaved(saved);
    } catch (err: any) {
      setValidationErrors([err?.message || 'Failed to save scholarship to Firestore.']);
    } finally {
      setSaving(false);
    }
  };

  const previewScholarship = buildCandidateScholarship(publishStatus);

  return (
    <div className="space-y-6 pb-16 min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleRequestLeave}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text hover:bg-surface-subtle transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to List</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-text truncate">
              {isEditing ? `Edit: ${initialScholarship.name}` : 'Create New Scholarship'}
            </h2>
            <p className="text-xs text-text-muted">
              {isDirty ? 'Unsaved changes pending' : 'All changes saved'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStudentPreview(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border-strong bg-surface text-xs font-semibold text-text hover:bg-surface-subtle transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4" />
            <span>Preview as Student</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave('Draft')}
            disabled={saving}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-primary/30 bg-primary-soft text-xs font-bold text-primary-text hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>Save as Draft</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave('Published')}
            disabled={saving}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-xs font-bold text-primary-foreground cursor-pointer whitespace-nowrap disabled:opacity-60 shadow-card transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Publish'}</span>
          </button>
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="p-4 rounded-2xl bg-danger-soft border border-danger-border text-danger-text space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Please fix the following before saving:</span>
          </div>
          <ul className="list-disc pl-6 space-y-0.5">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Section 1: Core Identity & Financial Benefit */}
      <section className="bg-surface rounded-2xl border border-border shadow-card p-5 sm:p-6 space-y-5">
        <h3 className="text-sm font-bold text-text border-b border-border pb-3">
          1. Core Details &amp; Financial Award
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Scholarship Name (kept consistent across languages) *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                markDirty();
                setName(e.target.value);
              }}
              placeholder="e.g. Swami Vivekananda Merit-cum-Means Scholarship (SVMCM)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Document ID {isEditing && '(Immutable)'}
            </label>
            <input
              type="text"
              value={id || (name ? slugifyId(name) : '')}
              disabled={isEditing}
              onChange={(e) => {
                markDirty();
                setId(e.target.value);
              }}
              placeholder="auto-generated-slug"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface-subtle font-mono text-xs text-text-muted focus:outline-hidden disabled:opacity-60"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Provider / Type *
            </label>
            <select
              value={provider}
              onChange={(e) => {
                markDirty();
                setProvider(e.target.value as ProviderType);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Numeric Amount (INR) *
            </label>
            <input
              type="number"
              min={1}
              value={amountValue}
              onChange={(e) => {
                markDirty();
                setAmountValue(e.target.value);
              }}
              placeholder="12000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm tabular-nums text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Disbursal Frequency
            </label>
            <select
              value={amountFrequency}
              onChange={(e) => {
                markDirty();
                setAmountFrequency(e.target.value as any);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            >
              <option value="per_year">Per Year</option>
              <option value="per_month">Per Month</option>
              <option value="one_time">One-time Grant</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Display Amount Text (optional override)
            </label>
            <input
              type="text"
              value={amountLabel}
              onChange={(e) => {
                markDirty();
                setAmountLabel(e.target.value);
              }}
              placeholder="e.g. ₹12,000 per year"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Official Application Link (https://) *
            </label>
            <input
              type="url"
              value={portalUrl}
              onChange={(e) => {
                markDirty();
                setPortalUrl(e.target.value);
              }}
              placeholder="https://scholarships.gov.in"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Portal Cycle Status
            </label>
            <select
              value={portalStatus}
              onChange={(e) => {
                markDirty();
                setPortalStatus(e.target.value as ScholarshipStatus);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            >
              {PORTAL_STATUSES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Visibility &amp; Listing State
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={publishStatus}
                onChange={(e) => {
                  markDirty();
                  setPublishStatus(e.target.value as PublishStatus);
                }}
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
              >
                <option value="Draft">Draft (Hidden from students)</option>
                <option value="Published">Published (Visible to students)</option>
                <option value="Closed">Closed</option>
              </select>

              <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface-subtle text-xs font-semibold text-text cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => {
                    markDirty();
                    setFeatured(e.target.checked);
                  }}
                  className="rounded accent-primary"
                />
                <span>Featured</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Cover Image Upload & Crop */}
      <section className="bg-surface rounded-2xl border border-border shadow-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-bold text-text flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-primary-text" />
            <span>2. Scholarship Image (JPG / PNG / WebP · Max 2 MB · Crop)</span>
          </h3>
          {imageUrl && (
            <button
              type="button"
              onClick={() => {
                markDirty();
                setImageUrl('');
                setImageUploadInfo(null);
              }}
              className="text-xs font-semibold text-danger-text hover:underline cursor-pointer"
            >
              Remove Image
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div className="space-y-3 min-w-0">
            <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-border-strong hover:border-primary transition-colors cursor-pointer bg-surface-subtle/60">
              <Upload className="w-5 h-5 text-primary-text" />
              <span className="text-xs font-semibold text-text text-center">
                Upload &amp; Crop Image (JPG, PNG, WebP · Max 2 MB)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageFileSelect}
                className="sr-only"
              />
            </label>

            <div className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <Link2 className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={imageExternalInput}
                  onChange={(e) => setImageExternalInput(e.target.value)}
                  placeholder="Or paste https:// image URL"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted focus:outline-hidden focus:ring-2 focus:ring-focus-ring"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyExternalImage}
                className="px-3 py-2 rounded-xl bg-surface-subtle hover:bg-border text-xs font-semibold text-text cursor-pointer shrink-0 transition-colors"
              >
                Use URL
              </button>
            </div>

            {imageUploadInfo && (
              <p className="text-[11px] font-medium text-success-text flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{imageUploadInfo}</span>
              </p>
            )}
          </div>

          <div className="aspect-16/9 rounded-xl border border-border bg-surface-subtle overflow-hidden flex items-center justify-center">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Scholarship preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs text-text-muted">No cover image selected (optional)</span>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Descriptions, Eligibility & How-to-Apply (EN / HI / BN) */}
      <section className="bg-surface rounded-2xl border border-border shadow-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <h3 className="text-sm font-bold text-text">
            3. Descriptions, Eligibility Copy &amp; Application Steps
          </h3>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-subtle border border-border">
            {(['en', 'hi', 'bn'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setActiveLangTab(code)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeLangTab === code
                    ? 'bg-surface text-primary-text shadow-card'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {code === 'en' ? 'English' : code === 'hi' ? 'हिंदी' : 'বাংলা'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Overview Description ({activeLangTab.toUpperCase()}) {activeLangTab === 'en' && '*'}
            </label>
            <textarea
              rows={3}
              value={description[activeLangTab]}
              onChange={(e) => {
                markDirty();
                setDescription((prev) => ({ ...prev, [activeLangTab]: e.target.value }));
              }}
              placeholder="Clear summary of scholarship purpose and benefits..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              Eligibility Description ({activeLangTab.toUpperCase()}) {activeLangTab === 'en' && '*'}
            </label>
            <textarea
              rows={3}
              value={eligibilityText[activeLangTab]}
              onChange={(e) => {
                markDirty();
                setEligibilityText((prev) => ({ ...prev, [activeLangTab]: e.target.value }));
              }}
              placeholder="Who qualifies for this scholarship..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text">
              How to Apply Steps ({activeLangTab.toUpperCase()})
            </label>
            <textarea
              rows={4}
              value={howToApply[activeLangTab]}
              onChange={(e) => {
                markDirty();
                setHowToApply((prev) => ({ ...prev, [activeLangTab]: e.target.value }));
              }}
              placeholder="Step 1: Register on official portal...&#10;Step 2: Upload Aadhaar and income certificate..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Timeline & Custom Milestones */}
      <section className="bg-surface rounded-2xl border border-border shadow-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-bold text-text flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary-text" />
            <span>4. Timeline &amp; Custom Milestones</span>
          </h3>
          <button
            type="button"
            onClick={addMilestone}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-border text-xs font-semibold text-text cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Milestone</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                markDirty();
                setStartDate(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Last Date (Deadline)</label>
            <input
              type="date"
              value={lastDate}
              onChange={(e) => {
                markDirty();
                setLastDate(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Verification Date</label>
            <input
              type="date"
              value={verificationDate}
              onChange={(e) => {
                markDirty();
                setVerificationDate(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Result Date</label>
            <input
              type="date"
              value={resultDate}
              onChange={(e) => {
                markDirty();
                setResultDate(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
            />
          </div>
        </div>

        {milestones.length > 0 && (
          <div className="space-y-3 pt-2">
            {milestones.map((ms, idx) => (
              <div
                key={ms.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2.5 p-3 rounded-xl bg-surface-subtle border border-border items-center"
              >
                <input
                  type="text"
                  value={ms.title}
                  onChange={(e) => updateMilestone(idx, { title: e.target.value })}
                  placeholder="Milestone title (e.g. Merit List Publication)"
                  className="md:col-span-4 px-3 py-2 rounded-lg border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted"
                />
                <input
                  type="date"
                  value={ms.date}
                  onChange={(e) => updateMilestone(idx, { date: e.target.value })}
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-border-strong bg-surface text-xs text-text"
                />
                <input
                  type="text"
                  value={ms.note || ''}
                  onChange={(e) => updateMilestone(idx, { note: e.target.value })}
                  placeholder="Optional note"
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted"
                />
                <div className="md:col-span-2 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => moveMilestone(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg border border-border text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMilestone(idx, 1)}
                    disabled={idx === milestones.length - 1}
                    className="p-1.5 rounded-lg border border-border text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMilestone(idx)}
                    className="p-1.5 rounded-lg border border-danger-border text-danger-text hover:bg-danger-soft cursor-pointer"
                    title="Remove Milestone"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 5: Structured Eligibility Rules */}
      <section className="bg-surface rounded-2xl border border-border shadow-card p-5 sm:p-6 space-y-5">
        <h3 className="text-sm font-bold text-text border-b border-border pb-3">
          5. Structured Eligibility Rules (Matching Engine Criteria)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Min Class 10 %</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={minPct10}
              onChange={(e) => { markDirty(); setMinPct10(e.target.value); }}
              placeholder="e.g. 60"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Min Class 12 %</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={minPct12}
              onChange={(e) => { markDirty(); setMinPct12(e.target.value); }}
              placeholder="e.g. 60"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Min CGPA (0–10)</label>
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={minCGPA}
              onChange={(e) => { markDirty(); setMinCGPA(e.target.value); }}
              placeholder="e.g. 6.0"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Max Annual Income (₹)</label>
            <input
              type="number"
              min={0}
              step={1000}
              value={maxIncome}
              onChange={(e) => { markDirty(); setMaxIncome(e.target.value); }}
              placeholder="e.g. 250000"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Min Age</label>
            <input
              type="number"
              min={10}
              max={60}
              value={minAge}
              onChange={(e) => { markDirty(); setMinAge(e.target.value); }}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Max Age</label>
            <input
              type="number"
              min={10}
              max={60}
              value={maxAge}
              onChange={(e) => { markDirty(); setMaxAge(e.target.value); }}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-sm text-text placeholder:text-text-muted"
            />
          </div>
        </div>

        {/* Course Levels */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text block">
            Course Levels *
          </label>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((lvl) => (
              <label
                key={lvl.value}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  allowedLevels.includes(lvl.value)
                    ? 'bg-primary-soft border-primary/40 text-primary-text'
                    : 'bg-surface-subtle border-border text-text-muted hover:text-text'
                }`}
              >
                <input
                  type="checkbox"
                  checked={allowedLevels.includes(lvl.value)}
                  onChange={() => toggleItem(allowedLevels, lvl.value, setAllowedLevels)}
                  className="rounded accent-primary"
                />
                <span>{lvl.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text block">
            Categories (Leave empty for All Categories)
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <label
                key={cat}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  allowedCategories.includes(cat)
                    ? 'bg-primary-soft border-primary/40 text-primary-text'
                    : 'bg-surface-subtle border-border text-text-muted hover:text-text'
                }`}
              >
                <input
                  type="checkbox"
                  checked={allowedCategories.includes(cat)}
                  onChange={() => toggleItem(allowedCategories, cat, setAllowedCategories)}
                  className="rounded accent-primary"
                />
                <span>{cat}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Gender */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text block">
            Gender Eligibility (Leave empty for All Genders)
          </label>
          <div className="flex flex-wrap gap-2">
            {GENDERS.map((g) => (
              <label
                key={g.value}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  allowedGenders.includes(g.value)
                    ? 'bg-primary-soft border-primary/40 text-primary-text'
                    : 'bg-surface-subtle border-border text-text-muted hover:text-text'
                }`}
              >
                <input
                  type="checkbox"
                  checked={allowedGenders.includes(g.value)}
                  onChange={() => toggleItem(allowedGenders, g.value, setAllowedGenders)}
                  className="rounded accent-primary"
                />
                <span>{g.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* States & Domicile */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-text">
              Allowed States / Domicile
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-success-text cursor-pointer">
              <input
                type="checkbox"
                checked={requiresWbDomicile}
                onChange={(e) => {
                  markDirty();
                  setRequiresWbDomicile(e.target.checked);
                  if (e.target.checked) {
                    setAllowedStates(['West Bengal']);
                  }
                }}
                className="rounded accent-primary"
              />
              <span>Requires West Bengal Domicile</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {INDIAN_STATES_LIST.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  markDirty();
                  if (st === 'All India') {
                    setAllowedStates(['All India']);
                    setRequiresWbDomicile(false);
                  } else {
                    const base = allowedStates.filter((x) => x !== 'All India');
                    const next = base.includes(st) ? base.filter((x) => x !== st) : [...base, st];
                    setAllowedStates(next.length > 0 ? next : ['All India']);
                  }
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  allowedStates.includes(st)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-surface-subtle text-text-muted border-border hover:text-text'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Disability & Special Criteria */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-border">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresDisability}
              onChange={(e) => { markDirty(); setRequiresDisability(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Requires Disability (PwD)</span>
          </label>

          {requiresDisability && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">Min Disability %:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={minDisabilityPct}
                onChange={(e) => { markDirty(); setMinDisabilityPct(e.target.value); }}
                className="w-20 px-2.5 py-1 rounded-lg border border-border-strong bg-surface text-xs text-text"
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresSingleGirlChild}
              onChange={(e) => { markDirty(); setRequiresSingleGirlChild(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Single Girl Child Only</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresKanyashree}
              onChange={(e) => { markDirty(); setRequiresKanyashree(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Kanyashree Beneficiary</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresOrphan}
              onChange={(e) => { markDirty(); setRequiresOrphan(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Orphan / Single Parent</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresArmedForces}
              onChange={(e) => { markDirty(); setRequiresArmedForces(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Armed Forces / Police Ward</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresSportsperson}
              onChange={(e) => { markDirty(); setRequiresSportsperson(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Recognized Sportsperson</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresFreedomFighterWard}
              onChange={(e) => { markDirty(); setRequiresFreedomFighterWard(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Freedom Fighter Ward</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresFirstGen}
              onChange={(e) => { markDirty(); setRequiresFirstGen(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>First-Generation Learner</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresBpl}
              onChange={(e) => { markDirty(); setRequiresBpl(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>BPL / Antyodaya Ration Card</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={requiresHosteller}
              onChange={(e) => { markDirty(); setRequiresHosteller(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Hosteller Required</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={notReceivingOtherScholarship}
              onChange={(e) => { markDirty(); setNotReceivingOtherScholarship(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>No Other Scholarship Allowed</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={meritBased}
              onChange={(e) => { markDirty(); setMeritBased(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Merit-Based Scheme</span>
          </label>
        </div>

        {/* Courses, School Classes, Percentage Basis, Entrance & Ranks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-border">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-text">
              Allowed Courses / Streams (comma-separated, leave blank for any)
            </label>
            <input
              type="text"
              value={coursesText}
              onChange={(e) => { markDirty(); setCoursesText(e.target.value); }}
              placeholder="e.g. Engineering, MBBS, Science"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Percentage Basis</label>
            <select
              value={percentageBasis}
              onChange={(e) => { markDirty(); setPercentageBasis(e.target.value as any); }}
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text"
            >
              <option value="latest">Latest Exam</option>
              <option value="class12">Class 12</option>
              <option value="class10">Class 10</option>
              <option value="any">Highest of Available</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">School Classes (e.g. 9, 10, 11, 12)</label>
            <input
              type="text"
              value={schoolClassesText}
              onChange={(e) => { markDirty(); setSchoolClassesText(e.target.value); }}
              placeholder="e.g. 9, 10"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Entrance Exam Required</label>
            <input
              type="text"
              value={entranceExamRequired}
              onChange={(e) => { markDirty(); setEntranceExamRequired(e.target.value); }}
              placeholder="e.g. JEE, NEET, GATE"
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text">Min Rank</label>
              <input
                type="number"
                min={1}
                value={minRank}
                onChange={(e) => { markDirty(); setMinRank(e.target.value); }}
                placeholder="1"
                className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text">Max Rank</label>
              <input
                type="number"
                min={1}
                value={maxRank}
                onChange={(e) => { markDirty(); setMaxRank(e.target.value); }}
                placeholder="10000"
                className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text">Age Cutoff Date</label>
            <input
              type="date"
              value={ageReferenceDate}
              onChange={(e) => { markDirty(); setAgeReferenceDate(e.target.value); }}
              className="w-full px-3 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text"
            />
          </div>
        </div>

        {/* Minorities, Institute Types, Areas, Covered Parent Occupations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-border">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text block">Minority Communities</label>
            <div className="flex flex-wrap gap-1.5">
              {MINORITIES.map((m) => (
                <label
                  key={m}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    allowedMinorities.includes(m)
                      ? 'bg-primary-soft border-primary/40 text-primary-text'
                      : 'bg-surface-subtle border-border text-text-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={allowedMinorities.includes(m)}
                    onChange={() => toggleItem(allowedMinorities, m, setAllowedMinorities)}
                    className="rounded accent-primary"
                  />
                  <span>{m}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text block">Institute Types &amp; Areas</label>
            <div className="flex flex-wrap gap-1.5">
              {INSTITUTE_TYPES.map((inst) => (
                <label
                  key={inst.value}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    allowedInstituteTypes.includes(inst.value)
                      ? 'bg-primary-soft border-primary/40 text-primary-text'
                      : 'bg-surface-subtle border-border text-text-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={allowedInstituteTypes.includes(inst.value)}
                    onChange={() => toggleItem(allowedInstituteTypes, inst.value, setAllowedInstituteTypes)}
                    className="rounded accent-primary"
                  />
                  <span>{inst.label}</span>
                </label>
              ))}
              {AREA_TYPES.map((ar) => (
                <label
                  key={ar.value}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    allowedAreas.includes(ar.value)
                      ? 'bg-primary-soft border-primary/40 text-primary-text'
                      : 'bg-surface-subtle border-border text-text-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={allowedAreas.includes(ar.value)}
                    onChange={() => toggleItem(allowedAreas, ar.value, setAllowedAreas)}
                    className="rounded accent-primary"
                  />
                  <span>{ar.label} Area</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-text block">Covered Parent Occupations</label>
            <div className="flex flex-wrap gap-1.5">
              {OCCUPATIONS.map((occ) => (
                <label
                  key={occ}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer capitalize ${
                    requiresOccupations.includes(occ)
                      ? 'bg-primary-soft border-primary/40 text-primary-text'
                      : 'bg-surface-subtle border-border text-text-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={requiresOccupations.includes(occ)}
                    onChange={() => toggleItem(requiresOccupations, occ, setRequiresOccupations)}
                    className="rounded accent-primary"
                  />
                  <span>{occ}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Criteria Verification Flag */}
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border space-y-2">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-text cursor-pointer">
            <input
              type="checkbox"
              checked={criteriaReviewed}
              onChange={(e) => { markDirty(); setCriteriaReviewed(e.target.checked); }}
              className="rounded accent-primary"
            />
            <span>Official Criteria Reviewed &amp; Complete (Unchecked = marked "Criteria incomplete", never auto-Eligible)</span>
          </label>
          {!criteriaReviewed && (
            <textarea
              rows={2}
              value={incompleteReasonsText}
              onChange={(e) => { markDirty(); setIncompleteReasonsText(e.target.value); }}
              placeholder="List what needs official verification (one per line)..."
              className="w-full px-3 py-2 rounded-lg border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted"
            />
          )}
        </div>
      </section>

      {/* Section 6: Documents Required */}
      <section className="bg-surface rounded-2xl border border-border shadow-card p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-text border-b border-border pb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary-text" />
          <span>6. Required Documents ({documentsRequired.length} selected)</span>
        </h3>

        <div className="flex flex-wrap gap-2">
          {STANDARD_DOCUMENTS.map((docItem) => {
            const selected = documentsRequired.includes(docItem.name);
            return (
              <button
                key={docItem.id}
                type="button"
                onClick={() => toggleItem(documentsRequired, docItem.name, setDocumentsRequired)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  selected
                    ? 'bg-success-soft border-success-border text-success-text'
                    : 'bg-surface-subtle border-border text-text-muted hover:text-text'
                }`}
              >
                {selected ? '✓ ' : '+ '}
                {docItem.name}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={customDocInput}
            onChange={(e) => setCustomDocInput(e.target.value)}
            placeholder="Add custom document requirement (e.g. Recommendation Letter)"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-border-strong bg-surface text-xs text-text placeholder:text-text-muted focus:outline-hidden focus:ring-2 focus:ring-focus-ring"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = customDocInput.trim();
              if (!trimmed || documentsRequired.includes(trimmed)) return;
              markDirty();
              setDocumentsRequired((prev) => [...prev, trimmed]);
              setCustomDocInput('');
            }}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-semibold cursor-pointer shrink-0 transition-colors"
          >
            Add
          </button>
        </div>
      </section>

      {/* Crop Modal */}
      {cropFile && (
        <AdminImageCropModal
          file={cropFile}
          scholarshipId={id || slugifyId(name || 'scholarship')}
          onCancel={() => setCropFile(null)}
          onComplete={({ url, method, sizeKB }) => {
            markDirty();
            setImageUrl(url);
            setImageUploadInfo(
              method === 'storage'
                ? `Uploaded cropped image to Firebase Storage (${sizeKB} KB)`
                : `Compressed under 300 KB (${sizeKB} KB) & embedded for Firestore`
            );
            setCropFile(null);
          }}
        />
      )}

      {/* Unsaved Changes Confirm Modal */}
      {showUnsavedConfirm && (
        <div className="fixed inset-0 z-50 bg-overlay backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-elevated rounded-2xl border border-border p-6 space-y-4 shadow-elevated">
            <h4 className="text-base font-bold text-text">
              Discard unsaved changes?
            </h4>
            <p className="text-xs text-text-muted leading-relaxed">
              You have unsaved edits in this scholarship form. Leaving now will discard all pending changes.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowUnsavedConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-border-strong text-text hover:bg-surface-subtle cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnsavedConfirm(false);
                  setIsDirty(false);
                  onCancel();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-danger-soft border border-danger-border text-danger-text hover:opacity-90 cursor-pointer"
              >
                Discard &amp; Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview as Student Modal */}
      {showStudentPreview && (
        <div className="fixed inset-0 z-50 bg-overlay backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-surface-elevated rounded-2xl border border-border shadow-elevated overflow-hidden my-8">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary-text" />
                <h4 className="text-sm font-bold text-text">
                  Preview as Student ({activeLangTab.toUpperCase()})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentPreview(false)}
                className="p-1.5 rounded-lg text-text-muted hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {previewScholarship.imageUrl && (
                <div className="aspect-16/9 rounded-xl overflow-hidden bg-surface-subtle border border-border">
                  <img
                    src={previewScholarship.imageUrl}
                    alt={previewScholarship.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-primary-text">
                    {previewScholarship.provider}
                  </span>
                  <span className="text-text-muted">·</span>
                  <StatusBadge status={previewScholarship.status} deadline={previewScholarship.deadline} />
                  {previewScholarship.featured && (
                    <>
                      <span className="text-text-muted">·</span>
                      <span className="font-semibold text-accent-text">Featured</span>
                    </>
                  )}
                </div>
                <h3 className="text-xl font-bold text-text">
                  {previewScholarship.name || 'Untitled Scholarship'}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  {getLocalizedText(previewScholarship.description, activeLangTab)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-surface-subtle border border-border text-xs">
                <div>
                  <span className="text-text-muted block">Award Amount</span>
                  <strong className="text-text text-sm">
                    {previewScholarship.amount}
                  </strong>
                </div>
                <div>
                  <span className="text-text-muted block">Deadline</span>
                  <strong className="text-text text-sm tabular-nums">
                    {previewScholarship.deadline || 'Check official portal'}
                  </strong>
                </div>
              </div>

              <div className="space-y-1.5">
                <h5 className="text-xs font-bold text-text uppercase tracking-wide">
                  Eligibility Summary
                </h5>
                <p className="text-xs sm:text-sm text-text-muted whitespace-pre-line">
                  {getLocalizedText(previewScholarship.eligibilityText, activeLangTab)}
                </p>
              </div>

              {previewScholarship.timeline?.milestones && previewScholarship.timeline.milestones.length > 0 && (
                <div className="space-y-1.5">
                  <h5 className="text-xs font-bold text-text uppercase tracking-wide">
                    Milestones
                  </h5>
                  <ul className="space-y-1 text-xs text-text-muted">
                    {previewScholarship.timeline.milestones.map((m) => (
                      <li key={m.id} className="flex justify-between">
                        <span>{m.title}</span>
                        <span className="font-mono tabular-nums">{m.date}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {previewScholarship.portalUrl && (
                <a
                  href={previewScholarship.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold transition-colors"
                >
                  <span>Apply on Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
