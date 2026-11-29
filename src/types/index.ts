export type ProviderType = 'Central' | 'West Bengal' | 'Private' | 'Fellowship' | 'Other';

export type EducationLevel = 'school' | 'diploma' | 'UG' | 'PG' | 'research';

export type ScholarshipStatus = 
  | 'OPEN' 
  | 'CLOSED' 
  | 'CHECK OFFICIAL SITE' 
  | 'EXAM-CYCLE BASED' 
  | 'RENEWAL ONLY' 
  | 'DISCONTINUED';

export type CategoryType =
  | 'General'
  | 'EWS'
  | 'OBC-NCL'
  | 'OBC'
  | 'SC'
  | 'ST'
  | 'EBC'
  | 'DNT'
  | 'minority';

export type MinorityCommunity =
  | 'none'
  | 'Muslim'
  | 'Christian'
  | 'Sikh'
  | 'Buddhist'
  | 'Jain'
  | 'Parsi';

export type CoveredOccupation =
  | 'none'
  | 'construction'
  | 'beedi'
  | 'mining'
  | 'sanitation'
  | 'railway'
  | 'artisan'
  | 'cine'
  | 'other';

export type InstituteType = 'govt' | 'aided' | 'private';
export type AreaType = 'rural' | 'urban';
export type MarksScale = 'percentage' | 'cgpa_10' | 'cgpa_4';
export type TriStateAnswer = 'yes' | 'no' | 'prefer_not_to_say' | '';
export type EntranceExamName =
  | 'none'
  | 'JEE'
  | 'NEET'
  | 'CUET'
  | 'GATE'
  | 'NET'
  | 'WBJEE'
  | 'CLAT'
  | 'others'
  | '';
export type DisabilityType =
  | 'visual'
  | 'hearing'
  | 'locomotor'
  | 'intellectual'
  | 'speech'
  | 'multiple'
  | 'other'
  | '';

export type PublishStatus = 'Draft' | 'Published' | 'Closed';

export interface ScholarshipMilestone {
  id: string;
  title: string;
  date: string;
  note?: string;
}

export interface ScholarshipTimeline {
  startDate?: string;
  lastDate?: string;
  verificationDate?: string;
  resultDate?: string;
  milestones?: ScholarshipMilestone[];
}

export interface ScholarshipCriteria {
  levels: EducationLevel[];
  schoolClasses?: number[];
  courses: string[];
  states: string[] | 'all';
  categories: CategoryType[];
  genders: ('male' | 'female' | 'other')[];
  minorityCommunities: MinorityCommunity[];
  minPercentage: number | null;
  percentageBasis?: 'class10' | 'class12' | 'latest' | 'any';
  minCGPA?: number | null;
  minRank: number | null;
  maxRank: number | null;
  entranceExamRequired?: string | null;
  maxIncome: number | null;
  minAge: number | null;
  maxAge: number | null;
  ageReferenceDate?: string | null;
  requiresDisability: boolean;
  minDisabilityPercentage?: number | null;
  requiresSingleGirlChild: boolean;
  requiresOrphan: boolean;
  requiresDefenceWard: boolean;
  requiresFreedomFighterWard?: boolean;
  requiresFirstGen: boolean;
  requiresOccupation: CoveredOccupation[];
  requiresBpl?: boolean;
  requiresHosteller?: boolean;
  requiresKanyashree?: boolean;
  requiresSportsperson?: boolean;
  instituteTypes: InstituteType[];
  areas?: AreaType[];
  notReceivingOtherScholarship: boolean;
  meritBased: boolean;
  reviewed: boolean;
  incompleteReasons?: string[];
}

export interface StructuredRules {
  minPercentageClass10?: number;
  minPercentageClass12?: number;
  minCGPA?: number;
  maxAnnualIncome?: number; // In Rupees per annum (e.g. 250000 = 2.5 Lakhs)
  allowedGenders?: ('male' | 'female' | 'other')[];
  allowedCategories?: CategoryType[];
  allowedMinorities?: MinorityCommunity[];
  allowedStates?: string[];
  allowedCourses?: string[];
  allowedInstituteTypes?: InstituteType[];
  requiresWestBengalDomicile?: boolean;
  requiresDisability?: boolean;
  minDisabilityPercentage?: number;
  requiresOrphan?: boolean;
  requiresArmedForcesWard?: boolean;
  requiresFreedomFighterWard?: boolean;
  requiresFirstGen?: boolean;
  requiresOccupation?: CoveredOccupation[];
  requiresBpl?: boolean;
  requiresHosteller?: boolean;
  requiresKanyashreeBeneficiary?: boolean;
  requiresSingleGirlChild?: boolean;
  requiresSportsperson?: boolean;
  notReceivingOtherScholarship?: boolean;
  meritBased?: boolean;
  reviewed?: boolean;
  allowedLevels?: EducationLevel[];
  schoolClasses?: number[];
  minAge?: number;
  maxAge?: number;
  minRank?: number;
  maxRank?: number;
  entranceExamRequired?: string;
}

export type LanguageCode = 'en' | 'hi' | 'bn';

export interface LocalizedText {
  en: string;
  hi: string;
  bn: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: ProviderType;
  type?: ProviderType;
  level: EducationLevel[];
  eligibilityText: string | LocalizedText;
  structuredRules: StructuredRules;
  criteria?: ScholarshipCriteria;
  documentsRequired: string[];
  status: ScholarshipStatus;
  publishStatus?: PublishStatus;
  featured?: boolean;
  imageUrl?: string;
  deadline?: string;
  timeline?: ScholarshipTimeline;
  portalUrl?: string;
  applyLink?: string;
  amount?: string;
  amountValue?: number;
  amountFrequency?: 'per_year' | 'per_month' | 'one_time';
  description?: string | LocalizedText;
  howToApply?: string | LocalizedText;
  isDeleted?: boolean;
  deletedAt?: any;
  deletedBy?: string;
  createdAt?: any;
  updatedAt?: any;
  createdBy?: string;
  updatedBy?: string;
}

export interface AdminRecord {
  uid: string;
  slot?: 'slot1' | 'slot2' | 'slot3';
  email: string;
  fullName: string;
  name?: string;
  createdAt?: any;
}

export type ActivityActionType =
  | 'create'
  | 'update'
  | 'publish'
  | 'hide'
  | 'duplicate'
  | 'soft_delete'
  | 'restore'
  | 'seed_directory'
  | 'admin_added'
  | 'admin_removed';

export interface ChangedFieldDiff {
  old: unknown;
  new: unknown;
}

export interface ActivityLogEntry {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: ActivityActionType;
  scholarshipId: string;
  scholarshipName?: string;
  changedFields: Record<string, ChangedFieldDiff>;
  timestamp?: any;
}

export interface StudentProfile {
  personal: {
    name: string;
    dob: string;
    gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | '';
    mobile: string;
    email?: string;
  };
  education: {
    level: EducationLevel | '';
    schoolClass?: number | null;
    course: string;
    college: string;
    instituteType?: InstituteType | '';
    yearOfStudy: string;
    percentageClass10?: number | null;
    percentageClass12?: number | null;
    currentMarksOrCGPA?: number | null;
    lastExamScale?: MarksScale;
    lastExamPercentage?: number | null;
    entranceExamName?: EntranceExamName;
    entranceExamRank?: number | null;
    receivingOtherScholarship?: TriStateAnswer;
  };
  domicile: {
    state: string;
    area?: AreaType | 'prefer_not_to_say' | '';
    isWestBengalResident: boolean;
  };
  family: {
    annualIncome: number | null;
    incomeRange: string;
    incomePreferNotToSay?: boolean;
  };
  category: CategoryType | 'prefer_not_to_say' | '';
  minorityCommunity: MinorityCommunity | 'prefer_not_to_say' | '';
  special: {
    hasDisability: TriStateAnswer;
    disabilityType?: DisabilityType;
    disabilityPercentage?: number | null;
    isOrphan: TriStateAnswer;
    isDefenceWard: TriStateAnswer;
    isFreedomFighterWard: TriStateAnswer;
    isFirstGenLearner: TriStateAnswer;
    isCoveredOccupationWard: TriStateAnswer;
    parentOccupation: CoveredOccupation | '';
    isBplOrRation: TriStateAnswer;
    isHosteller: TriStateAnswer;
    isSingleGirlChild: TriStateAnswer;
    isSportsperson: TriStateAnswer;
    isKanyashreeBeneficiary: TriStateAnswer;
    // Legacy boolean compatibility aliases
    isArmedForcesOrPoliceWard?: boolean;
    isRailwayOrBeediWorkerWard?: boolean;
  };
  updatedAt?: string;
}

export interface UserDocument {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  fatherName: string;
  authProvider: 'password' | 'google';
  emailVerified: boolean;
  profileComplete: boolean;
  onboardingStep: number;
  createdAt?: any;
  updatedAt?: any;
  // Extended Step 2, Step 3 & Full Profile Data
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | '';
  category?: CategoryType | 'prefer_not_to_say' | '';
  minorityCommunity?: MinorityCommunity | 'prefer_not_to_say' | '';
  religion?: 'None' | 'Muslim' | 'Christian' | 'Sikh' | 'Buddhist' | 'Jain' | 'Parsi' | 'Other' | '';
  domicileState?: string;
  area?: AreaType | 'prefer_not_to_say' | '';
  isWestBengalResident?: boolean;
  hasDisability?: boolean | TriStateAnswer;
  disabilityType?: DisabilityType;
  disabilityPercentage?: number | null;
  annualIncome?: number | null;
  incomeRange?: string;
  incomePreferNotToSay?: boolean;
  academicLevel?: 'class-9-10' | 'class-11-12' | 'UG' | 'PG' | 'PhD' | 'diploma' | EducationLevel | '';
  schoolClass?: number | null;
  course?: string;
  institute?: string;
  instituteType?: InstituteType | '';
  yearOfStudy?: string;
  percentageOrCGPA?: number | string | null;
  lastExamScale?: MarksScale;
  lastExamPercentage?: number | null;
  percentageClass10?: number | null;
  percentageClass12?: number | null;
  entranceExamName?: EntranceExamName;
  entranceExamRank?: number | null;
  receivingOtherScholarship?: TriStateAnswer;
  lastExamPassed?: string;
  yearOfPassing?: string;
  specialCriteria?: {
    hasDisability?: TriStateAnswer;
    disabilityType?: DisabilityType;
    disabilityPercentage?: number | null;
    isSingleGirlChild?: TriStateAnswer;
    isOrphan?: TriStateAnswer;
    isDefenceWard?: TriStateAnswer;
    isFreedomFighterWard?: TriStateAnswer;
    isFirstGenLearner?: TriStateAnswer;
    isCoveredOccupationWard?: TriStateAnswer;
    parentOccupation?: CoveredOccupation | '';
    isBplOrRation?: TriStateAnswer;
    isHosteller?: TriStateAnswer;
    isSportsperson?: TriStateAnswer;
    isKanyashreeBeneficiary?: TriStateAnswer;
  };
  applications?: Record<string, { status: ApplicationStatus; notes?: string; appliedDate?: string }>;
}

export interface User {
  id: string;
  uid: string;
  name: string;
  fullName: string;
  email: string;
  mobile: string;
  phone: string;
  dob?: string;
  fatherName?: string;
  authProvider?: 'password' | 'google';
  emailVerified: boolean;
  profileComplete: boolean;
  onboardingStep: number;
  avatarUrl?: string;
  createdAt: string;
  updatedAt?: string;
  // Extended profile fields
  gender?: string;
  category?: CategoryType | 'prefer_not_to_say' | '';
  minorityCommunity?: MinorityCommunity | 'prefer_not_to_say' | '';
  religion?: string;
  domicileState?: string;
  area?: AreaType | 'prefer_not_to_say' | '';
  isWestBengalResident?: boolean;
  hasDisability?: boolean | TriStateAnswer;
  disabilityType?: DisabilityType;
  disabilityPercentage?: number | null;
  annualIncome?: number | null;
  incomeRange?: string;
  incomePreferNotToSay?: boolean;
  academicLevel?: string;
  schoolClass?: number | null;
  course?: string;
  institute?: string;
  instituteType?: InstituteType | '';
  yearOfStudy?: string;
  percentageOrCGPA?: number | string | null;
  lastExamScale?: MarksScale;
  lastExamPercentage?: number | null;
  percentageClass10?: number | null;
  percentageClass12?: number | null;
  entranceExamName?: EntranceExamName;
  entranceExamRank?: number | null;
  receivingOtherScholarship?: TriStateAnswer;
  lastExamPassed?: string;
  yearOfPassing?: string;
  specialCriteria?: UserDocument['specialCriteria'];
  applications?: Record<string, { status: ApplicationStatus; notes?: string; appliedDate?: string }>;
}

export interface DocumentStatus {
  hasDocument: boolean;
  previewUrl?: string; // in-memory only, never persisted
}

export type DocumentChecklist = Record<string, DocumentStatus>;

export type ApplicationStatus = 
  | 'Not Started' 
  | 'In Progress' 
  | 'Applied' 
  | 'Awarded' 
  | 'Rejected'
  | BookmarkStatus;

export type BookmarkStatus = 
  | 'not_started' 
  | 'in_progress' 
  | 'applied' 
  | 'awarded' 
  | 'rejected'
  | 'will_apply'
  | 'not_applying';

export interface BookmarkRecord {
  status: BookmarkStatus;
  notes?: string;
  savedAt: string;
  appliedDate?: string;
}

export type BookmarksMap = Record<string, BookmarkRecord>;

export type MatchResultStatus = 
  | 'Likely eligible' 
  | 'Possibly eligible (check conditions)' 
  | 'Not eligible' 
  | 'Can\'t tell - check official site'
  | 'Profile not completed';

export type EligibilityGroup = 'eligible' | 'almost_eligible' | 'not_eligible';

export type CriterionOutcome = 'PASS' | 'FAIL' | 'UNKNOWN';

export interface CriterionCheck {
  key: string;
  label: string;
  outcome: CriterionOutcome;
  studentValue: string;
  requiredValue: string;
  reason: string;
  missingField?: string;
}

export interface MatchEvaluation {
  scholarshipId: string;
  status: MatchResultStatus;
  group: EligibilityGroup;
  matchPercentage: number; // 0 to 100
  isExpiredOrClosed?: boolean;
  criteriaIncomplete?: boolean;
  summaryReason: string;
  criteriaChecks: CriterionCheck[];
  missingRequirements: string[];
  eligibleReasons: string[];
  disqualificationReasons: string[];
  reasons: string[];
  disqualifications: string[];
  matchedRulesCount: number;
  totalApplicableRules: number;
}

export type SearchQuerySource = 'search' | 'category_filter' | 'home_quick_category';

export interface SearchQueryLogEntry {
  id: string;
  queryText: string;
  category: string;
  categories: string[];
  filterSource: SearchQuerySource;
  lang: LanguageCode;
  uid?: string | null;
  resultCount: number;
  createdAt?: any;
}

export interface CategorySearchStat {
  category: string;
  count: number;
  sharePct: number;
  textQueryCount: number;
  filterClickCount: number;
  topTerms: string[];
}

export interface TopSearchTermStat {
  term: string;
  isFilterOnly: boolean;
  primaryCategory: string;
  categories: string[];
  count: number;
  avgResults: number;
  lastSearchedAt: number | null;
}

export interface SearchQueryAnalyticsSummary {
  totalQueries: number;
  textQueryCount: number;
  filterClickCount: number;
  uniqueTermsCount: number;
  avgResultCount: number;
  categories: CategorySearchStat[];
  topTerms: TopSearchTermStat[];
}

