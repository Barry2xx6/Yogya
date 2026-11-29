/**
 * @file dataService.ts
 * Real Firebase Authentication and Cloud Firestore Data Service for Yogya.
 * Powered strictly by Firebase Authentication and Firestore.
 */

import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile as updateFirebaseAuthProfile,
  deleteUser as deleteFirebaseUser,
  User as FirebaseUser,
  onAuthStateChanged
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, googleProvider, formatFirebaseAuthError } from './firebase';
import scholarshipsData from '../data/scholarships.json';
import { 
  Scholarship, 
  StudentProfile, 
  DocumentChecklist, 
  BookmarksMap, 
  BookmarkStatus,
  User,
  UserDocument,
  LanguageCode,
  EducationLevel,
  TriStateAnswer,
  MinorityCommunity,
  CategoryType,
  CoveredOccupation
} from '../types';
import { translateKey } from './i18n';

function resolveLang(lang?: LanguageCode): LanguageCode {
  if (lang) return lang;
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('yogya.lang') || localStorage.getItem('yogya_lang');
    if (saved === 'en' || saved === 'hi' || saved === 'bn') return saved;
  }
  return 'en';
}

export interface DocumentDefinition {
  id: string;
  name: string;
  description: string;
  warning?: string;
  acceptsPreview: boolean;
}

export const STANDARD_DOCUMENTS: DocumentDefinition[] = [
  {
    id: 'passport-photo',
    name: 'Passport Size Photograph',
    description: 'Recent clear colored photograph with white or neutral background (under 100KB for official portals).',
    acceptsPreview: true
  },
  {
    id: 'id-proof',
    name: 'Government ID Proof (Aadhaar / Voter ID)',
    description: 'Valid national ID proof. Aadhaar must ideally be linked to your primary mobile number for DBT scholarship disbursal.',
    warning: 'Ensure your name and date of birth match your matriculation marksheet exactly.',
    acceptsPreview: true
  },
  {
    id: 'class-10-marksheet',
    name: 'Class 10 (Madhyamik / Secondary) Marksheet',
    description: 'Board examination marksheet. Serves as primary verification for age and foundation grade.',
    acceptsPreview: true
  },
  {
    id: 'class-12-marksheet',
    name: 'Class 12 (Higher Secondary) Marksheet',
    description: 'Higher secondary marksheet indicating stream, subject breakdown, and overall percentage.',
    acceptsPreview: true
  },
  {
    id: 'latest-marksheet',
    name: 'Latest Semester / Graduation Marksheet',
    description: 'Previous semester or degree certificate (for UG continuing years, PG, and Fellowship schemes).',
    acceptsPreview: true
  },
  {
    id: 'bonafide-cert',
    name: 'Admission / Bonafide Certificate',
    description: 'Current institution enrollment proof or verified bonafide certificate issued by your college principal or registrar.',
    acceptsPreview: true
  },
  {
    id: 'fee-receipt',
    name: 'Current Academic Year Fee Receipt',
    description: 'Official fee payment voucher displaying tuition, lab, and institutional charges breakdown.',
    acceptsPreview: true
  },
  {
    id: 'income-cert',
    name: 'Family Income Certificate',
    description: 'Official income proof issued by authorized competent authority (SDO / BDO / Jt. BDO / Tahsildar / Executive Officer).',
    warning: 'CRITICAL: Most schemes (SVMCM, NSP, Oasis) require an income certificate issued within the last 6 months.',
    acceptsPreview: true
  },
  {
    id: 'domicile-cert',
    name: 'Domicile / Residential Certificate',
    description: 'Proof of continuous residence issued by local authority, Pradhan, Ward Councilor, SDO, or District Magistrate.',
    warning: 'Mandatory for state-specific schemes including West Bengal SVMCM, Kanyashree, Aikyashree, and Oasis.',
    acceptsPreview: true
  },
  {
    id: 'caste-cert',
    name: 'Caste / Category Certificate (SC / ST / OBC / EWS)',
    description: 'Digital certificate issued in the student\'s own name by Sub-Divisional Officer / District Welfare Officer.',
    warning: 'Certificates in parents\' name are rejected by NSP and Oasis. It must be in the student\'s name.',
    acceptsPreview: true
  },
  {
    id: 'disability-cert',
    name: 'Disability Certificate (UDID Card)',
    description: 'Swavlamban UDID card or government hospital medical board certificate proving 40%+ permanent benchmark disability.',
    acceptsPreview: true
  },
  {
    id: 'bank-passbook',
    name: 'Bank Passbook Front Page or Cancelled Cheque',
    description: 'Displays clear Account Number, IFSC code, and Branch. Must be in student\'s own single name and seeded with NPCI/Aadhaar.',
    warning: 'Avoid joint accounts with parents. Ensure DBT (Direct Benefit Transfer) is active on your bank branch.',
    acceptsPreview: true
  }
];

// In-memory store for local image previews in current browser tab (never uploaded)
const inMemoryPreviewUrls: Record<string, string> = {};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.warn('Firestore Operation Notice:', JSON.stringify(errInfo));
  return errInfo;
}

/**
 * HELPER: Clean Indian Phone Number
 * Strips +91, spaces, dashes
 */
export function cleanIndianPhoneNumber(phone: string): string {
  return phone.replace(/^\+91/, '').replace(/[\s-]/g, '').trim();
}

/**
 * HELPER: Validate Indian Phone Number
 * Must be 10 digits starting with 6-9, no all-repeated or obvious sequential digits
 */
export function isValidIndianPhoneNumber(phone: string, lang?: LanguageCode): { valid: boolean; error?: string } {
  const activeLang = resolveLang(lang);
  const cleaned = cleanIndianPhoneNumber(phone);
  if (!cleaned) {
    return { valid: false, error: translateKey('val.phone_required', activeLang) };
  }
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return { valid: false, error: translateKey('val.phone_format', activeLang) };
  }
  // Check for repeated digits (e.g. 9999999999, 1111111111)
  if (/^(\d)\1{9}$/.test(cleaned)) {
    return { valid: false, error: translateKey('val.phone_repeated', activeLang) };
  }
  // Check for sequential digits (e.g. 1234567890, 9876543210, 0123456789)
  const sequentialPatterns = ['0123456789', '1234567890', '9876543210', '8765432109'];
  if (sequentialPatterns.includes(cleaned)) {
    return { valid: false, error: translateKey('val.phone_sequential', activeLang) };
  }
  return { valid: true };
}

/**
 * HELPER: Validate Age from DOB (must be between 14 and 40)
 */
export function calculateAge(dobString: string): number {
  if (!dobString) return 0;
  const birthDate = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export function isValidDOB(dobString: string, lang?: LanguageCode): { valid: boolean; error?: string } {
  const activeLang = resolveLang(lang);
  if (!dobString) return { valid: false, error: translateKey('val.dob_required', activeLang) };
  const birthDate = new Date(dobString);
  const today = new Date();
  if (birthDate > today) {
    return { valid: false, error: translateKey('val.dob_future', activeLang) };
  }
  const age = calculateAge(dobString);
  if (age < 14) {
    return { valid: false, error: translateKey('val.dob_min_age', activeLang) };
  }
  if (age > 40) {
    return { valid: false, error: translateKey('val.dob_max_age', activeLang) };
  }
  return { valid: true };
}

function toTriState(val: unknown): TriStateAnswer {
  if (val === true || val === 'yes') return 'yes';
  if (val === false || val === 'no') return 'no';
  if (val === 'prefer_not_to_say') return 'prefer_not_to_say';
  return '';
}

function normalizeAcademicLevel(rawLevel?: string): EducationLevel | '' {
  if (!rawLevel) return '';
  if (rawLevel === 'school' || rawLevel === 'class-9-10' || rawLevel === 'class-11-12') return 'school';
  if (rawLevel === 'diploma') return 'diploma';
  if (rawLevel === 'UG') return 'UG';
  if (rawLevel === 'PG') return 'PG';
  if (rawLevel === 'research' || rawLevel === 'PhD') return 'research';
  return '';
}

/**
 * HELPER: Map Firebase User and Firestore Document to App User
 */
export function mapFirebaseUser(fbUser: FirebaseUser, extra?: Partial<UserDocument>): User {
  const fullName = extra?.fullName || fbUser.displayName || 'Student';
  const phone = extra?.phone || (fbUser.phoneNumber ? cleanIndianPhoneNumber(fbUser.phoneNumber) : '');
  const sc = extra?.specialCriteria || {};

  const legacyMinority =
    extra?.minorityCommunity ||
    (extra?.religion && extra.religion !== 'None' && extra.religion !== 'Other'
      ? (extra.religion as MinorityCommunity)
      : '');

  const disState =
    sc.hasDisability !== undefined ? toTriState(sc.hasDisability) : toTriState(extra?.hasDisability);

  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    name: fullName,
    fullName: fullName,
    email: fbUser.email || extra?.email || '',
    mobile: phone,
    phone: phone,
    dob: extra?.dob || '',
    fatherName: extra?.fatherName || '',
    authProvider: extra?.authProvider || (fbUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'password'),
    emailVerified: fbUser.emailVerified || extra?.emailVerified || false,
    profileComplete: extra?.profileComplete ?? false,
    onboardingStep: extra?.onboardingStep || 1,
    avatarUrl: fbUser.photoURL || undefined,
    createdAt: extra?.createdAt?.toDate ? extra.createdAt.toDate().toISOString() : (fbUser.metadata.creationTime || new Date().toISOString()),
    updatedAt: extra?.updatedAt?.toDate ? extra.updatedAt.toDate().toISOString() : (typeof extra?.updatedAt === 'string' ? extra.updatedAt : undefined),
    gender: extra?.gender || '',
    category: extra?.category || '',
    minorityCommunity: legacyMinority || (extra?.religion === 'None' ? 'none' : ''),
    religion: extra?.religion || '',
    domicileState: extra?.domicileState || '',
    area: extra?.area || '',
    isWestBengalResident: extra?.isWestBengalResident ?? (extra?.domicileState === 'West Bengal'),
    hasDisability: disState,
    disabilityType: sc.disabilityType || extra?.disabilityType || '',
    disabilityPercentage: sc.disabilityPercentage ?? extra?.disabilityPercentage ?? null,
    annualIncome: extra?.annualIncome ?? null,
    incomeRange: extra?.incomeRange || '',
    incomePreferNotToSay: Boolean(extra?.incomePreferNotToSay),
    academicLevel: extra?.academicLevel || '',
    schoolClass: extra?.schoolClass ?? null,
    course: extra?.course || '',
    institute: extra?.institute || '',
    instituteType: extra?.instituteType || '',
    yearOfStudy: extra?.yearOfStudy || '',
    percentageOrCGPA: extra?.percentageOrCGPA ?? null,
    lastExamScale: extra?.lastExamScale || 'percentage',
    lastExamPercentage: extra?.lastExamPercentage ?? null,
    percentageClass10: extra?.percentageClass10 ?? null,
    percentageClass12: extra?.percentageClass12 ?? null,
    entranceExamName: extra?.entranceExamName || '',
    entranceExamRank: extra?.entranceExamRank ?? null,
    receivingOtherScholarship: extra?.receivingOtherScholarship || '',
    lastExamPassed: extra?.lastExamPassed || '',
    yearOfPassing: extra?.yearOfPassing || '',
    specialCriteria: {
      hasDisability: disState,
      disabilityType: sc.disabilityType || extra?.disabilityType || '',
      disabilityPercentage: sc.disabilityPercentage ?? extra?.disabilityPercentage ?? null,
      isSingleGirlChild: toTriState(sc.isSingleGirlChild),
      isOrphan: toTriState(sc.isOrphan),
      isDefenceWard: toTriState(sc.isDefenceWard),
      isFreedomFighterWard: toTriState(sc.isFreedomFighterWard),
      isFirstGenLearner: toTriState(sc.isFirstGenLearner),
      isCoveredOccupationWard: toTriState(sc.isCoveredOccupationWard),
      parentOccupation: sc.parentOccupation || '',
      isBplOrRation: toTriState(sc.isBplOrRation),
      isHosteller: toTriState(sc.isHosteller),
      isSportsperson: toTriState(sc.isSportsperson),
      isKanyashreeBeneficiary: toTriState(sc.isKanyashreeBeneficiary)
    }
  };
}

/**
 * Convert User into standard StudentProfile for matcher.
 * Blank / Prefer-not-to-say values stay explicitly UNKNOWN (never silently defaulted to pass).
 */
export function mapUserToStudentProfile(user: User): StudentProfile {
  let marksNum: number | null = null;
  if (user.percentageOrCGPA !== null && user.percentageOrCGPA !== undefined && user.percentageOrCGPA !== '') {
    const parsed = typeof user.percentageOrCGPA === 'number'
      ? user.percentageOrCGPA
      : parseFloat(String(user.percentageOrCGPA));
    if (!isNaN(parsed) && parsed > 0) marksNum = parsed;
  }

  const level = normalizeAcademicLevel(user.academicLevel);
  let inferredClass = user.schoolClass ?? null;
  if (!inferredClass && user.academicLevel === 'class-9-10') inferredClass = 10;
  if (!inferredClass && user.academicLevel === 'class-11-12') inferredClass = 12;

  const scale = user.lastExamScale || (marksNum != null && marksNum <= 10 ? 'cgpa_10' : 'percentage');
  const computedLatestPct =
    user.lastExamPercentage ??
    (marksNum != null
      ? scale === 'cgpa_4'
        ? Number(((marksNum / 4) * 100).toFixed(2))
        : scale === 'cgpa_10'
          ? Number((marksNum * 9.5).toFixed(2))
          : marksNum
      : null);

  const sc = user.specialCriteria || {};
  const disState = sc.hasDisability !== undefined ? toTriState(sc.hasDisability) : toTriState(user.hasDisability);
  const rawGender = user.gender;
  const normalizedGender: StudentProfile['personal']['gender'] =
    rawGender === 'male' || rawGender === 'female' || rawGender === 'other' || rawGender === 'prefer_not_to_say'
      ? rawGender
      : '';

  const domicileState = (user.domicileState || '').trim();

  return {
    personal: {
      name: user.fullName || user.name || '',
      dob: user.dob || '',
      gender: normalizedGender,
      mobile: user.phone || user.mobile || '',
      email: user.email || ''
    },
    education: {
      level,
      schoolClass: inferredClass,
      course: user.course || '',
      college: user.institute || '',
      instituteType: user.instituteType || '',
      yearOfStudy: user.yearOfStudy || '',
      percentageClass10: user.percentageClass10 ?? null,
      percentageClass12: user.percentageClass12 ?? null,
      currentMarksOrCGPA: marksNum,
      lastExamScale: scale,
      lastExamPercentage: computedLatestPct,
      entranceExamName: user.entranceExamName || '',
      entranceExamRank: user.entranceExamRank ?? null,
      receivingOtherScholarship: toTriState(user.receivingOtherScholarship)
    },
    domicile: {
      state: domicileState,
      area: user.area || '',
      isWestBengalResident: domicileState.toLowerCase() === 'west bengal' || user.isWestBengalResident === true
    },
    family: {
      annualIncome: user.incomePreferNotToSay ? null : (user.annualIncome ?? null),
      incomeRange: user.incomePreferNotToSay ? 'prefer_not_to_say' : (user.incomeRange || ''),
      incomePreferNotToSay: Boolean(user.incomePreferNotToSay || user.incomeRange === 'prefer_not_to_say')
    },
    category: (user.category as CategoryType | 'prefer_not_to_say' | '') || '',
    minorityCommunity: (user.minorityCommunity as MinorityCommunity | 'prefer_not_to_say' | '') || '',
    special: {
      hasDisability: disState,
      disabilityType: sc.disabilityType || user.disabilityType || '',
      disabilityPercentage: sc.disabilityPercentage ?? user.disabilityPercentage ?? null,
      isOrphan: toTriState(sc.isOrphan),
      isDefenceWard: toTriState(sc.isDefenceWard),
      isFreedomFighterWard: toTriState(sc.isFreedomFighterWard),
      isFirstGenLearner: toTriState(sc.isFirstGenLearner),
      isCoveredOccupationWard: toTriState(sc.isCoveredOccupationWard),
      parentOccupation: (sc.parentOccupation as CoveredOccupation | '') || '',
      isBplOrRation: toTriState(sc.isBplOrRation),
      isHosteller: toTriState(sc.isHosteller),
      isSingleGirlChild: toTriState(sc.isSingleGirlChild),
      isSportsperson: toTriState(sc.isSportsperson),
      isKanyashreeBeneficiary: toTriState(sc.isKanyashreeBeneficiary)
    },
    updatedAt: user.updatedAt || new Date().toISOString()
  };
}

let pendingAuthSetup: Promise<void> | null = null;

export async function runWithAuthSetup<T>(task: () => Promise<T>): Promise<T> {
  const prev = pendingAuthSetup;
  let releaseLock!: () => void;
  const currentLock = new Promise<void>((resolve) => {
    releaseLock = resolve;
  });
  pendingAuthSetup = currentLock;
  try {
    if (prev) {
      await prev.catch(() => undefined);
    }
    return await task();
  } finally {
    releaseLock();
    if (pendingAuthSetup === currentLock) {
      pendingAuthSetup = null;
    }
  }
}

/**
 * AUTHENTICATION: Single Source of Truth via Firebase Auth + Firestore users/{uid}
 */
export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (pendingAuthSetup) {
      try {
        await pendingAuthSetup;
      } catch {
        // Active auth flow already handles and reports errors
      }
    }

    const activeFbUser = auth.currentUser;
    if (fbUser && activeFbUser && activeFbUser.uid === fbUser.uid) {
      try {
        // Admin portal/dashboard sessions authenticate against admins/{uid}, never student users/{uid}
        if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
          callback(null);
          return;
        }

        const userDocRef = doc(db, 'users', activeFbUser.uid);
        const userSnap = await getDoc(userDocRef);
        if (!userSnap.exists()) {
          // If user is a registered staff admin, they do not have a student document in users/{uid}
          const adminSnap = await getDoc(doc(db, 'admins', activeFbUser.uid)).catch(() => null);
          if (adminSnap?.exists()) {
            callback(null);
            return;
          }

          // Auto-heal missing student Firestore doc so interrupted/legacy Firebase Auth users land cleanly in onboarding
          const isGoogle = activeFbUser.providerData?.some((p) => p.providerId === 'google.com');
          const initialDoc: UserDocument = {
            uid: activeFbUser.uid,
            fullName: activeFbUser.displayName || 'Student',
            email: (activeFbUser.email || '').trim().toLowerCase(),
            phone: activeFbUser.phoneNumber ? cleanIndianPhoneNumber(activeFbUser.phoneNumber) : '',
            dob: '',
            fatherName: '',
            authProvider: isGoogle ? 'google' : 'password',
            emailVerified: activeFbUser.emailVerified,
            profileComplete: false,
            onboardingStep: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          await writeUserProfileWithRetry(activeFbUser, initialDoc);
          callback(mapFirebaseUser(activeFbUser, initialDoc));
          return;
        }
        const extraData = userSnap.data() as Partial<UserDocument>;
        const appUser = mapFirebaseUser(activeFbUser, extraData);
        callback(appUser);
      } catch (err: any) {
        console.error(err?.code || 'firestore/read-error', err);
        handleFirestoreError(err, OperationType.GET, `users/${activeFbUser.uid}`);
        callback(null);
      }
    } else {
      callback(null);
    }
  });
}

async function writeUserProfileWithRetry(fbUser: FirebaseUser, initialDoc: UserDocument): Promise<void> {
  const userDocRef = doc(db, 'users', fbUser.uid);
  await fbUser.getIdToken(true).catch(() => undefined);
  try {
    await setDoc(userDocRef, initialDoc);
  } catch (firstErr: any) {
    console.error(
      firstErr?.code || 'firestore/setdoc-attempt-1-failed',
      firstErr?.message || '',
      firstErr
    );
    await new Promise((resolve) => setTimeout(resolve, 350));
    await fbUser.getIdToken(true).catch(() => undefined);
    await setDoc(userDocRef, initialDoc);
  }
}

/**
 * Handle OAuth redirect result if page was reloaded after signInWithRedirect
 */
export async function checkRedirectResult(): Promise<User | null> {
  return runWithAuthSetup(async () => {
    try {
      const result = await getRedirectResult(auth);
      if (result?.user) {
        await result.user.getIdToken(true).catch(() => undefined);
        const uid = result.user.uid;
        const userDocRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userDocRef);
        if (!userSnap.exists()) {
          const initialDoc: UserDocument = {
            uid,
            fullName: result.user.displayName || 'Student',
            email: (result.user.email || '').trim().toLowerCase(),
            phone: result.user.phoneNumber ? cleanIndianPhoneNumber(result.user.phoneNumber) : '',
            dob: '',
            fatherName: '',
            authProvider: 'google',
            emailVerified: result.user.emailVerified,
            profileComplete: false,
            onboardingStep: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          await writeUserProfileWithRetry(result.user, initialDoc);
          return mapFirebaseUser(result.user, initialDoc);
        }
        return mapFirebaseUser(result.user, userSnap.data() as Partial<UserDocument>);
      }
    } catch (err: any) {
      console.error(err?.code || 'auth/redirect-error', err?.message || '', err);
    }
    return null;
  });
}

/**
 * Real Firebase Sign Up with Email and Password
 * Mandatory Fields: fullName, email, password, phone, dob, fatherName
 */
export async function signUpUser(data: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  dob: string;
  fatherName: string;
}, lang?: LanguageCode): Promise<{ user?: User; error?: string }> {
  const activeLang = resolveLang(lang);
  return runWithAuthSetup(async () => {
    try {
      const normalizedEmail = data.email.trim().toLowerCase();
      const cleanPhone = cleanIndianPhoneNumber(data.phone);

      // 1. Client-side sanity checks
      if (!data.fullName || data.fullName.trim().length < 3 || !/^[a-zA-Z\s.]{3,100}$/.test(data.fullName.trim())) {
        return { error: translateKey('val.name_invalid', activeLang) };
      }
      if (!data.fatherName || data.fatherName.trim().length < 3 || !/^[a-zA-Z\s.]{3,100}$/.test(data.fatherName.trim())) {
        return { error: translateKey('val.father_invalid', activeLang) };
      }
      const phoneCheck = isValidIndianPhoneNumber(cleanPhone, activeLang);
      if (!phoneCheck.valid) {
        return { error: phoneCheck.error || translateKey('val.phone_format', activeLang) };
      }
      const dobCheck = isValidDOB(data.dob, activeLang);
      if (!dobCheck.valid) {
        return { error: dobCheck.error || translateKey('val.dob_required', activeLang) };
      }
      if (data.password.length < 8 || !/(?=.*[a-zA-Z])(?=.*\d)/.test(data.password)) {
        return { error: translateKey('val.password_weak', activeLang) };
      }

      // 2. Create User in Firebase Authentication (auto-signs in cred.user)
      const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, data.password);
      const uid = cred.user.uid;

      // 3. RIGHT AFTER AUTH SUCCESS: Guarantee token is attached & write Firestore doc at users/{uid} (with 1 retry)
      const initialDoc: UserDocument = {
        uid,
        fullName: data.fullName.trim(),
        email: normalizedEmail,
        phone: cleanPhone,
        dob: data.dob,
        fatherName: data.fatherName.trim(),
        authProvider: 'password',
        emailVerified: false,
        profileComplete: false,
        onboardingStep: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      try {
        await writeUserProfileWithRetry(cred.user, initialDoc);
      } catch (fsErr: any) {
        console.error(fsErr?.code || 'firestore/setdoc-failed', fsErr?.message || '', fsErr);
        handleFirestoreError(fsErr, OperationType.CREATE, `users/${uid}`);
        // Delete the newly created Auth user if retry still fails so email isn't stuck as already-in-use
        try {
          await cred.user.delete();
        } catch (cleanupErr: any) {
          console.error(cleanupErr?.code || 'auth/cleanup-failed', cleanupErr?.message || '', cleanupErr);
          await signOut(auth).catch(() => undefined);
        }
        return { error: formatFirebaseAuthError(fsErr, activeLang) };
      }

      // 4. Set Firebase Auth displayName
      try {
        await updateFirebaseAuthProfile(cred.user, {
          displayName: data.fullName.trim()
        });
      } catch (profileErr: any) {
        console.error(profileErr?.code || 'auth/update-profile-failed', profileErr?.message || '', profileErr);
      }

      // 5. Send verification email
      try {
        await sendEmailVerification(cred.user);
      } catch (evErr: any) {
        console.error(evErr?.code || 'auth/send-verification-failed', evErr?.message || '', evErr);
      }

      const appUser = mapFirebaseUser(cred.user, initialDoc);
      return { user: appUser };
    } catch (err: any) {
      console.error(err?.code || 'auth/signup-error', err?.message || '', err);
      const message = formatFirebaseAuthError(err, activeLang);
      return { error: message };
    }
  });
}

/**
 * Real Firebase Log In with Email and Password
 */
export async function loginUser(email: string, password: string, lang?: LanguageCode): Promise<{ user?: User; error?: string }> {
  const activeLang = resolveLang(lang);
  return runWithAuthSetup(async () => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      const uid = cred.user.uid;
      const userDocRef = doc(db, 'users', uid);

      // Read user document from Firestore users/{uid}
      let extraData: Partial<UserDocument>;
      try {
        await cred.user.getIdToken(true).catch(() => undefined);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          extraData = snap.data() as Partial<UserDocument>;
        } else {
          // Ensure Firestore document exists for previously created Auth users
          const fallbackDoc: UserDocument = {
            uid,
            fullName: cred.user.displayName || 'Student',
            email: normalizedEmail,
            phone: cred.user.phoneNumber ? cleanIndianPhoneNumber(cred.user.phoneNumber) : '',
            dob: '',
            fatherName: '',
            authProvider: 'password',
            emailVerified: cred.user.emailVerified,
            profileComplete: false,
            onboardingStep: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          await writeUserProfileWithRetry(cred.user, fallbackDoc);
          extraData = fallbackDoc;
        }
      } catch (fsErr: any) {
        console.error(fsErr?.code || 'firestore/login-read-failed', fsErr?.message || '', fsErr);
        handleFirestoreError(fsErr, OperationType.GET, `users/${uid}`);
        await signOut(auth).catch(() => undefined);
        return { error: formatFirebaseAuthError(fsErr, activeLang) };
      }

      const appUser = mapFirebaseUser(cred.user, extraData);
      return { user: appUser };
    } catch (err: any) {
      console.error(err?.code || 'auth/login-error', err?.message || '', err);
      const message = formatFirebaseAuthError(err, activeLang);
      return { error: message };
    }
  });
}

/**
 * Real Google Sign In with signInWithPopup
 */
export async function googleSignInUser(lang?: LanguageCode): Promise<{ user?: User; error?: string; redirecting?: boolean }> {
  const activeLang = resolveLang(lang);
  return runWithAuthSetup(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const uid = cred.user.uid;
      const userDocRef = doc(db, 'users', uid);
      let extraData: Partial<UserDocument>;

      try {
        await cred.user.getIdToken(true).catch(() => undefined);
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const initialDoc: UserDocument = {
            uid,
            fullName: cred.user.displayName || 'Student',
            email: (cred.user.email || '').trim().toLowerCase(),
            phone: cred.user.phoneNumber ? cleanIndianPhoneNumber(cred.user.phoneNumber) : '',
            dob: '',
            fatherName: '',
            authProvider: 'google',
            emailVerified: cred.user.emailVerified,
            profileComplete: false,
            onboardingStep: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          await writeUserProfileWithRetry(cred.user, initialDoc);
          extraData = initialDoc;
        } else {
          extraData = snap.data() as Partial<UserDocument>;
        }
      } catch (fsErr: any) {
        console.error(fsErr?.code || 'firestore/google-sync-failed', fsErr?.message || '', fsErr);
        handleFirestoreError(fsErr, OperationType.WRITE, `users/${uid}`);
        await signOut(auth).catch(() => undefined);
        return { error: formatFirebaseAuthError(fsErr, activeLang) };
      }

      const appUser = mapFirebaseUser(cred.user, extraData);
      return { user: appUser };
    } catch (err: any) {
      console.error(err?.code || 'auth/google-signin-error', err?.message || '', err);
      // If popup was blocked by browser, automatically fall back to signInWithRedirect
      if (err?.code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return { redirecting: true };
        } catch (redirectErr: any) {
          console.error(redirectErr?.code || 'auth/redirect-signin-error', redirectErr?.message || '', redirectErr);
          return { error: formatFirebaseAuthError(redirectErr, activeLang) };
        }
      }

      const message = formatFirebaseAuthError(err, activeLang);
      return { error: message };
    }
  });
}

/**
 * Real Password Reset with Firebase sendPasswordResetEmail
 */
export async function resetUserPassword(email: string, lang?: LanguageCode): Promise<{ success: boolean; error?: string }> {
  const activeLang = resolveLang(lang);
  try {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
    return { success: true };
  } catch (error: any) {
    const message = formatFirebaseAuthError(error, activeLang);
    return { success: false, error: message };
  }
}

/**
 * Resend Email Verification
 */
export async function resendVerificationEmail(lang?: LanguageCode): Promise<{ success: boolean; error?: string }> {
  const activeLang = resolveLang(lang);
  try {
    if (!auth.currentUser) {
      return { success: false, error: translateKey('err.unknown', activeLang) };
    }
    await sendEmailVerification(auth.currentUser);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: formatFirebaseAuthError(error, activeLang) };
  }
}

/**
 * Reload Auth User (to refresh emailVerified status)
 */
export async function reloadAuthUser(): Promise<boolean> {
  try {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      return auth.currentUser.emailVerified;
    }
  } catch (e) {
    console.warn('Reload auth user notice:', e);
  }
  return false;
}

/**
 * Save Onboarding Step to Firestore users/{uid}
 */
export async function saveOnboardingStep(
  userId: string,
  stepNumber: number,
  data: Partial<UserDocument>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !userId || uid !== userId) {
    return;
  }
  try {
    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, {
      ...data,
      uid,
      onboardingStep: stepNumber,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err: any) {
    console.error(err?.code || 'firestore/step-write-failed', err?.message || '', err);
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    throw err;
  }
}

/**
 * Complete Onboarding in Firestore users/{uid}
 */
export async function completeOnboarding(
  userId: string,
  finalData: Partial<UserDocument>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !userId || uid !== userId) {
    return;
  }
  try {
    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, {
      ...finalData,
      uid,
      profileComplete: true,
      onboardingStep: 4,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err: any) {
    console.error(err?.code || 'firestore/complete-write-failed', err?.message || '', err);
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    throw err;
  }
}

/**
 * Delete User Account & All Firestore Data
 */
export async function deleteUserAccountAndData(userId: string, lang?: LanguageCode): Promise<{ success: boolean; error?: string }> {
  const activeLang = resolveLang(lang);
  try {
    if (userId && auth.currentUser && auth.currentUser.uid === userId) {
      // 1. Delete user doc in Firestore
      try {
        await deleteDoc(doc(db, 'users', userId));
      } catch (err) {
        console.warn('Delete user doc notice:', err);
      }
      
      // 2. Delete auth user
      await deleteFirebaseUser(auth.currentUser);
      
      // 3. Clear in-memory
      Object.keys(inMemoryPreviewUrls).forEach(k => delete inMemoryPreviewUrls[k]);
      return { success: true };
    }
    return { success: false, error: translateKey('err.unknown', activeLang) };
  } catch (err: any) {
    return { success: false, error: formatFirebaseAuthError(err, activeLang) };
  }
}

/**
 * Real Log Out via Firebase signOut
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth);
  Object.keys(inMemoryPreviewUrls).forEach(k => delete inMemoryPreviewUrls[k]);
}

/**
 * Fetch Published Scholarships from Firestore collection 'scholarships' with safe fallback to bundled JSON
 */
export async function fetchScholarshipsFromFirestore(): Promise<Scholarship[]> {
  const bundled = scholarshipsData as Scholarship[];
  if (!auth.currentUser) {
    return bundled;
  }
  try {
    const colRef = collection(db, 'scholarships');
    const q = query(
      colRef,
      where('publishStatus', '==', 'Published'),
      where('isDeleted', '==', false)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const firestoreList: Scholarship[] = [];
      snap.forEach(docSnap => {
        firestoreList.push({ id: docSnap.id, ...(docSnap.data() as any) });
      });
      // If full directory is synced in Firestore, use it authoritatively;
      // otherwise merge newly created/edited Firestore items with starter directory.
      if (firestoreList.length >= 25) {
        return firestoreList;
      }
      const map = new Map<string, Scholarship>();
      bundled.forEach(item => map.set(item.id, item));
      firestoreList.forEach(item => map.set(item.id, item));
      return Array.from(map.values());
    }
  } catch (err) {
    console.warn('Using bundled scholarships directory:', err);
  }
  return bundled;
}

/**
 * SCHOLARSHIPS DIRECTORY (Synchronous fallback & access)
 */
export function getScholarships(): Scholarship[] {
  return scholarshipsData as Scholarship[];
}

export function getScholarshipById(id: string): Scholarship | undefined {
  const all = getScholarships();
  return all.find(s => s.id === id);
}

/**
 * Fetch all data for the authenticated user from Firestore: users/{uid}
 */
export async function fetchUserDataFromFirestore(userId: string): Promise<{
  userDoc?: UserDocument;
  profile?: StudentProfile;
  checklist?: Record<string, { hasDocument: boolean }>;
  bookmarks?: BookmarksMap;
}> {
  if (!userId || !auth.currentUser || auth.currentUser.uid !== userId) {
    return {};
  }
  try {
    const userDocRef = doc(db, 'users', userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data() as UserDocument & { checklist?: any; bookmarks?: any };
      return {
        userDoc: data,
        checklist: data.checklist || undefined,
        bookmarks: data.bookmarks || undefined
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${userId}`);
  }
  return {};
}

/**
 * Save user profile in Firestore under users/{uid}
 */
export async function saveProfileToFirestore(userId: string, profile: StudentProfile): Promise<void> {
  if (!userId || !auth.currentUser || auth.currentUser.uid !== userId) {
    return;
  }
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      fullName: profile.personal.name,
      phone: profile.personal.mobile,
      dob: profile.personal.dob,
      gender: profile.personal.gender,
      domicileState: profile.domicile.state,
      area: profile.domicile.area || '',
      isWestBengalResident: profile.domicile.isWestBengalResident,
      annualIncome: profile.family.annualIncome,
      incomeRange: profile.family.incomeRange,
      incomePreferNotToSay: Boolean(profile.family.incomePreferNotToSay),
      category: profile.category,
      minorityCommunity: profile.minorityCommunity || '',
      academicLevel: profile.education.level,
      schoolClass: profile.education.schoolClass ?? null,
      course: profile.education.course,
      institute: profile.education.college,
      instituteType: profile.education.instituteType || '',
      yearOfStudy: profile.education.yearOfStudy || '',
      percentageOrCGPA: profile.education.currentMarksOrCGPA ?? profile.education.lastExamPercentage ?? null,
      lastExamScale: profile.education.lastExamScale || 'percentage',
      lastExamPercentage: profile.education.lastExamPercentage ?? null,
      percentageClass10: profile.education.percentageClass10 ?? null,
      percentageClass12: profile.education.percentageClass12 ?? null,
      entranceExamName: profile.education.entranceExamName || '',
      entranceExamRank: profile.education.entranceExamRank ?? null,
      receivingOtherScholarship: profile.education.receivingOtherScholarship || '',
      hasDisability: profile.special.hasDisability,
      disabilityType: profile.special.disabilityType || '',
      disabilityPercentage: profile.special.disabilityPercentage ?? null,
      specialCriteria: {
        hasDisability: profile.special.hasDisability,
        disabilityType: profile.special.disabilityType || '',
        disabilityPercentage: profile.special.disabilityPercentage ?? null,
        isSingleGirlChild: profile.special.isSingleGirlChild,
        isOrphan: profile.special.isOrphan,
        isDefenceWard: profile.special.isDefenceWard,
        isFreedomFighterWard: profile.special.isFreedomFighterWard,
        isFirstGenLearner: profile.special.isFirstGenLearner,
        isCoveredOccupationWard: profile.special.isCoveredOccupationWard,
        parentOccupation: profile.special.parentOccupation || '',
        isBplOrRation: profile.special.isBplOrRation,
        isHosteller: profile.special.isHosteller,
        isSportsperson: profile.special.isSportsperson,
        isKanyashreeBeneficiary: profile.special.isKanyashreeBeneficiary
      },
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${userId}`);
  }
}

/**
 * Save checklist in Firestore under users/{uid}
 */
export async function saveChecklistToFirestore(userId: string, checklist: DocumentChecklist): Promise<void> {
  if (!userId || !auth.currentUser || auth.currentUser.uid !== userId) {
    return;
  }
  try {
    const persistable: Record<string, { hasDocument: boolean }> = {};
    Object.keys(checklist).forEach(k => {
      persistable[k] = {
        hasDocument: !!checklist[k]?.hasDocument
      };
    });

    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      checklist: persistable,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${userId}`);
  }
}

/**
 * Save bookmark in Firestore under users/{uid}
 */
export async function saveBookmarkToFirestore(
  userId: string,
  currentBookmarks: BookmarksMap,
  id: string,
  status: BookmarkStatus | null,
  notes?: string,
  appliedDate?: string
): Promise<BookmarksMap> {
  const updated: BookmarksMap = { ...currentBookmarks };
  if (status === null) {
    delete updated[id];
  } else {
    updated[id] = {
      status,
      notes: notes !== undefined ? notes : updated[id]?.notes,
      savedAt: updated[id]?.savedAt || new Date().toISOString(),
      appliedDate: appliedDate !== undefined ? appliedDate : updated[id]?.appliedDate
    };
  }

  if (userId && auth.currentUser && auth.currentUser.uid === userId) {
    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, {
        bookmarks: updated,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userId}`);
    }
  }

  return updated;
}

/**
 * Wipe all user data from Firestore under users/{uid}
 */
export async function wipeUserDataFromFirestore(userId: string): Promise<void> {
  if (userId && auth.currentUser && auth.currentUser.uid === userId) {
    try {
      const userDocRef = doc(db, 'users', userId);
      await deleteDoc(userDocRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${userId}`);
    }
  }
  Object.keys(inMemoryPreviewUrls).forEach(k => delete inMemoryPreviewUrls[k]);
}

/**
 * Local Document Preview handling (in-memory for current tab only)
 */
export function setLocalDocumentPreview(docId: string, previewUrl: string | undefined, userId?: string): void {
  const previewKey = `${userId || 'active'}_${docId}`;
  if (previewUrl) {
    inMemoryPreviewUrls[previewKey] = previewUrl;
  } else {
    delete inMemoryPreviewUrls[previewKey];
  }
}

export function getLocalDocumentPreview(docId: string, userId?: string): string | undefined {
  return inMemoryPreviewUrls[`${userId || 'active'}_${docId}`];
}
