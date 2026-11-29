import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User as UserIcon, 
  MapPin, 
  GraduationCap, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatNumber, formatDate } from '../services/i18n';
import { 
  cleanIndianPhoneNumber, 
  isValidIndianPhoneNumber, 
  isValidDOB, 
  calculateAge 
} from '../services/dataService';
import { formatFirebaseAuthError } from '../services/firebase';
import { CategoryType, MinorityCommunity, TriStateAnswer, AreaType, MarksScale, InstituteType } from '../types';

const INDIAN_STATES = [
  'West Bengal',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry'
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, saveStep, finishOnboarding } = useApp();
  const { lang, t } = useI18n();

  // Active step (1, 2, 3, or 4)
  const [currentStep, setCurrentStep] = useState<number>(() => {
    return user?.onboardingStep && user.onboardingStep >= 1 && user.onboardingStep <= 4 
      ? user.onboardingStep 
      : 1;
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1: Personal Details
  const [fullName, setFullName] = useState(user?.fullName || user?.name || '');
  const [phone, setPhone] = useState(user?.phone || user?.mobile || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [fatherName, setFatherName] = useState(user?.fatherName || '');

  // Step 2: Background & Category
  const [gender, setGender] = useState<string>(user?.gender || '');
  const [category, setCategory] = useState<CategoryType | 'prefer_not_to_say' | ''>(user?.category || '');
  const [minorityCommunity, setMinorityCommunity] = useState<MinorityCommunity | 'prefer_not_to_say' | ''>(
    user?.minorityCommunity || ''
  );
  const [domicileState, setDomicileState] = useState<string>(user?.domicileState || '');
  const [area, setArea] = useState<AreaType | 'prefer_not_to_say' | ''>(user?.area || '');
  const [hasDisability, setHasDisability] = useState<TriStateAnswer>(() => {
    if (user?.specialCriteria?.hasDisability) return user.specialCriteria.hasDisability;
    if (user?.hasDisability === true || user?.hasDisability === 'yes') return 'yes';
    if (user?.hasDisability === false || user?.hasDisability === 'no') return 'no';
    return '';
  });
  const [disabilityPercentage, setDisabilityPercentage] = useState<number>(user?.disabilityPercentage || 40);
  const [incomeRange, setIncomeRange] = useState<string>(user?.incomeRange || '');
  const [annualIncome] = useState<string>(user?.annualIncome ? String(user.annualIncome) : '');

  // Step 3: Academic Details
  const [academicLevel, setAcademicLevel] = useState<string>(user?.academicLevel || '');
  const [schoolClass, setSchoolClass] = useState<number | null>(user?.schoolClass ?? null);
  const [course, setCourse] = useState(user?.course || '');
  const [institute, setInstitute] = useState(user?.institute || '');
  const [instituteType, setInstituteType] = useState<InstituteType | ''>(user?.instituteType || '');
  const [lastExamScale, setLastExamScale] = useState<MarksScale>(user?.lastExamScale || 'percentage');
  const [percentageOrCGPA, setPercentageOrCGPA] = useState(user?.percentageOrCGPA ? String(user.percentageOrCGPA) : '');
  const [lastExamPassed, setLastExamPassed] = useState(user?.lastExamPassed || '');
  const [yearOfPassing, setYearOfPassing] = useState(user?.yearOfPassing || '2025');

  // Step 4: Consent & Declaration
  const [declarationChecked, setDeclarationChecked] = useState(false);

  // Sync if user data loads late
  useEffect(() => {
    if (user) {
      if (user.fullName && !fullName) setFullName(user.fullName);
      if (user.phone && !phone) setPhone(user.phone);
      if (user.dob && !dob) setDob(user.dob);
      if (user.fatherName && !fatherName) setFatherName(user.fatherName);
      if (user.onboardingStep && user.onboardingStep > currentStep) {
        setCurrentStep(user.onboardingStep);
      }
    }
  }, [user]);

  // Validations
  const isNameValid = fullName.trim().length >= 3 && /^[a-zA-Z\s.]{3,100}$/.test(fullName.trim());
  const isFatherNameValid = fatherName.trim().length >= 3 && /^[a-zA-Z\s.]{3,100}$/.test(fatherName.trim());
  const phoneValidation = isValidIndianPhoneNumber(phone, lang);
  const dobValidation = isValidDOB(dob, lang);
  const isStep1Valid = isNameValid && isFatherNameValid && phoneValidation.valid && dobValidation.valid;

  const isStep2Valid = !!gender && !!category && !!domicileState && !!incomeRange;

  const isMarksValid = percentageOrCGPA.trim().length > 0 && !isNaN(parseFloat(percentageOrCGPA)) && parseFloat(percentageOrCGPA) > 0;
  const isStep3Valid = !!academicLevel && course.trim().length >= 2 && institute.trim().length >= 3 && isMarksValid && lastExamPassed.trim().length >= 2;

  // Navigation handlers
  const handleNextStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStep1Valid) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveStep(2, {
        fullName: fullName.trim(),
        phone: cleanIndianPhoneNumber(phone),
        dob,
        fatherName: fatherName.trim()
      });
      setCurrentStep(2);
    } catch (err: any) {
      console.error(err?.code || 'onboarding/step1-error', err?.message || '', err);
      setErrorMsg(formatFirebaseAuthError(err, lang) || t('err.step_save', { step: formatNumber(1) }));
    } finally {
      setSaving(false);
    }
  };

  const handleNextStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStep2Valid) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      const numericInc = annualIncome ? parseInt(annualIncome, 10) : null;
      const isPrefNot = incomeRange === 'prefer_not_to_say';
      await saveStep(3, {
        gender: gender as any,
        category: category as any,
        minorityCommunity: minorityCommunity as any,
        domicileState,
        area: area as any,
        isWestBengalResident: domicileState === 'West Bengal',
        hasDisability: hasDisability || 'prefer_not_to_say',
        disabilityPercentage: hasDisability === 'yes' ? Number(disabilityPercentage) : null,
        specialCriteria: {
          ...(user?.specialCriteria || {}),
          hasDisability: hasDisability || 'prefer_not_to_say',
          disabilityPercentage: hasDisability === 'yes' ? Number(disabilityPercentage) : null
        },
        incomeRange,
        incomePreferNotToSay: isPrefNot,
        annualIncome: isPrefNot ? null : numericInc
      });
      setCurrentStep(3);
    } catch (err: any) {
      console.error(err?.code || 'onboarding/step2-error', err?.message || '', err);
      setErrorMsg(formatFirebaseAuthError(err, lang) || t('err.step_save', { step: formatNumber(2) }));
    } finally {
      setSaving(false);
    }
  };

  const handleNextStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStep3Valid) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      const parsedMarks = parseFloat(percentageOrCGPA);
      const pctConverted = !isNaN(parsedMarks)
        ? lastExamScale === 'cgpa_4'
          ? Number(((parsedMarks / 4) * 100).toFixed(2))
          : lastExamScale === 'cgpa_10'
            ? Number((parsedMarks * 9.5).toFixed(2))
            : parsedMarks
        : null;
      const resolvedSchoolClass =
        schoolClass ??
        (academicLevel === 'class-9-10' ? 10 : academicLevel === 'class-11-12' ? 12 : null);

      await saveStep(4, {
        academicLevel: academicLevel as any,
        schoolClass: resolvedSchoolClass,
        course: course.trim(),
        institute: institute.trim(),
        instituteType: instituteType as any,
        percentageOrCGPA: isNaN(parsedMarks) ? percentageOrCGPA.trim() : parsedMarks,
        lastExamScale,
        lastExamPercentage: pctConverted,
        lastExamPassed: lastExamPassed.trim(),
        yearOfPassing: yearOfPassing.trim()
      });
      setCurrentStep(4);
    } catch (err: any) {
      console.error(err?.code || 'onboarding/step3-error', err?.message || '', err);
      setErrorMsg(formatFirebaseAuthError(err, lang) || t('err.step_save', { step: formatNumber(3) }));
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = async () => {
    if (!declarationChecked) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await finishOnboarding({
        profileComplete: true,
        onboardingStep: 4
      });
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      console.error(err?.code || 'onboarding/finish-error', err?.message || '', err);
      setErrorMsg(formatFirebaseAuthError(err, lang) || t('err.complete_profile'));
    } finally {
      setSaving(false);
    }
  };

  const getGenderLabel = (g: string) => {
    if (g === 'female') return t('opt.gender.female');
    if (g === 'male') return t('opt.gender.male');
    if (g === 'other') return t('opt.gender.other');
    if (g === 'prefer_not_to_say') return t('opt.gender.prefer_not');
    return g;
  };

  const getIncomeLabel = (inc: string) => {
    if (inc === 'prefer_not_to_say') return 'Prefer not to say';
    const keyMap: Record<string, string> = {
      'under-1.5L': 'opt.income.under_1.5L',
      'under-2.5L': 'opt.income.under_2.5L',
      '2.5L-4.5L': 'opt.income.2.5L_4.5L',
      '4.5L-6L': 'opt.income.4.5L_6L',
      '6L-8L': 'opt.income.6L_8L',
      'above-8L': 'opt.income.above_8L'
    };
    return keyMap[inc] ? t(keyMap[inc]) : inc;
  };

  const getMinorityLabel = (rel: string) => {
    if (!rel) return 'Not specified';
    if (rel === 'prefer_not_to_say') return 'Prefer not to say';
    const keyMap: Record<string, string> = {
      none: 'opt.religion.none',
      Muslim: 'opt.religion.muslim',
      Christian: 'opt.religion.christian',
      Sikh: 'opt.religion.sikh',
      Buddhist: 'opt.religion.buddhist',
      Jain: 'opt.religion.jain',
      Parsi: 'opt.religion.parsi'
    };
    return keyMap[rel] ? t(keyMap[rel]) : rel;
  };

  const getLevelLabel = (lvl: string) => {
    const keyMap: Record<string, string> = {
      'class-9-10': 'opt.level.class_9_10',
      'class-11-12': 'opt.level.class_11_12',
      UG: 'opt.level.ug',
      PG: 'opt.level.pg',
      diploma: 'opt.level.diploma',
      PhD: 'opt.level.phd'
    };
    return keyMap[lvl] ? t(keyMap[lvl]) : lvl;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Onboarding Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-subtle border border-border text-xs font-bold text-primary-text">
            <Sparkles className="w-3.5 h-3.5 text-primary-text" />
            <span>{t('onboard.badge')}</span>
          </div>
          <h1 className={`text-2xl sm:text-3xl font-black text-text ${lang === 'en' ? 'tracking-tight' : ''}`}>
            {t('onboard.title')}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-lg mx-auto">
            {t('onboard.subtitle')}
          </p>
        </div>

        {/* Progress Bar & Steps Indicator */}
        <div className="bg-surface rounded-2xl p-4 sm:p-5 border border-border shadow-card space-y-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-text-muted">
              {t('onboard.step_of', { step: formatNumber(currentStep) })}
            </span>
            <span className="text-primary-text font-extrabold">
              {t('onboard.pct_complete', { pct: formatNumber(currentStep * 25) })}
            </span>
          </div>
          
          {/* Progress bar track */}
          <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
            <div 
              className="h-full bg-action transition-all duration-300 ease-out"
              style={{ width: `${currentStep * 25}%` }}
            />
          </div>

          {/* Stepper items */}
          <div className="grid grid-cols-4 gap-2 text-center pt-1">
            {[
              { num: 1, label: t('onboard.tab_personal'), icon: UserIcon },
              { num: 2, label: t('onboard.tab_category'), icon: MapPin },
              { num: 3, label: t('onboard.tab_academic'), icon: GraduationCap },
              { num: 4, label: t('onboard.tab_review'), icon: CheckCircle2 }
            ].map(item => {
              const isPast = currentStep > item.num;
              const isCurrent = currentStep === item.num;
              return (
                <div key={item.num} className="flex flex-col items-center gap-1">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-colors ${
                    isPast 
                      ? 'bg-success-soft text-success-text border border-success-border shadow-2xs' 
                      : isCurrent 
                        ? 'bg-action text-action-fg shadow-card ring-2 ring-focus-ring/30' 
                        : 'bg-surface-subtle text-text-muted'
                  }`}>
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : formatNumber(item.num)}
                  </div>
                  <span className={`text-[11px] font-semibold hidden sm:inline ${
                    isCurrent ? 'text-text font-bold' : 'text-text-muted'
                  }`}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-danger-soft border border-danger-border text-xs sm:text-sm text-danger-text flex items-start gap-2.5 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-danger-text mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ================= STEP 1: PERSONAL DETAILS ================= */}
        {currentStep === 1 && (
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-6 animate-fade-in">
            <div className="border-b border-border pb-4">
              <h2 className="text-lg font-bold text-text flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-primary-text" />
                <span>{t('onboard.step1_heading')}</span>
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                {t('onboard.step1_sub')}
              </p>
            </div>

            <form onSubmit={handleNextStep1} className="space-y-5">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.fullname_label')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('onboard.fullname_placeholder')}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                />
                {!isNameValid && fullName.length > 0 && (
                  <p className="text-[11px] text-danger-text font-medium">{t('val.name_invalid')}</p>
                )}
              </div>

              {/* Father's Name */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.fathername_label')}
                </label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder={t('onboard.fathername_placeholder')}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                />
                {!isFatherNameValid && fatherName.length > 0 && (
                  <p className="text-[11px] text-danger-text font-medium">{t('val.father_invalid')}</p>
                )}
              </div>

              {/* Mobile Number with +91 prefix */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.mobile_label')}
                </label>
                <div className="relative flex rounded-xl border border-border-strong overflow-hidden focus-within:ring-2 focus-within:ring-focus-ring">
                  <div className="bg-surface-subtle px-3.5 py-2.5 text-xs sm:text-sm font-bold text-text-muted border-r border-border-strong flex items-center select-none">
                    +91
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    maxLength={10}
                    required
                    className="w-full min-h-[44px] px-3 py-2.5 bg-surface text-text placeholder:text-text-muted/60 text-sm focus:outline-hidden"
                  />
                </div>
                {!phoneValidation.valid && phone.length > 0 && (
                  <p className="text-[11px] text-danger-text font-medium">{phoneValidation.error}</p>
                )}
                <p className="text-[11px] text-text-muted">{t('onboard.mobile_hint')}</p>
              </div>

              {/* Date of Birth */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.dob_label')}
                  </label>
                  {dob && dobValidation.valid && (
                    <span className="text-[11px] font-bold text-primary-text">
                      {t('onboard.age_years', { age: formatNumber(calculateAge(dob)) })}
                    </span>
                  )}
                </div>
                <input
                  type="date"
                  value={dob}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                />
                {!dobValidation.valid && dob.length > 0 && (
                  <p className="text-[11px] text-danger-text font-medium">{dobValidation.error}</p>
                )}
                <p className="text-[11px] text-text-muted">{t('onboard.dob_hint')}</p>
              </div>

              {/* Submit Step 1 */}
              <div className="pt-4 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={!isStep1Valid || saving}
                  className={`min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-card ${
                    isStep1Valid && !saving
                      ? 'bg-action hover:bg-action-hover text-action-fg cursor-pointer'
                      : 'bg-surface-subtle text-text-muted border border-border cursor-not-allowed'
                  }`}
                >
                  <span>{saving ? t('btn.saving') : t('onboard.next_step2')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </form>
          </div>
        )}

        {/* ================= STEP 2: CATEGORY & BACKGROUND ================= */}
        {currentStep === 2 && (
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-6 animate-fade-in">
            <div className="border-b border-border pb-4">
              <h2 className="text-lg font-bold text-text flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-text" />
                <span>{t('onboard.step2_heading')}</span>
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                {t('onboard.step2_sub')}
              </p>
            </div>

            <form onSubmit={handleNextStep2} className="space-y-5">
              
              {/* Gender */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.gender_label')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'female', label: t('opt.gender.female') },
                    { id: 'male', label: t('opt.gender.male') },
                    { id: 'other', label: t('opt.gender.other') },
                    { id: 'prefer_not_to_say', label: t('opt.gender.prefer_not') }
                  ].map(g => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGender(g.id)}
                      className={`min-h-[44px] py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all text-center cursor-pointer ${
                        gender === g.id
                          ? 'border-action bg-action-soft text-text ring-2 ring-focus-ring/30'
                          : 'border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Social Category */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.category_label')}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {(['General', 'EWS', 'OBC-NCL', 'SC', 'ST', 'prefer_not_to_say'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                        category === cat
                          ? 'border-action bg-action-soft text-text ring-2 ring-focus-ring/30'
                          : 'border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text'
                      }`}
                    >
                      {cat === 'prefer_not_to_say' ? 'Prefer not' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Minority Community */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  Minority Community (optional)
                </label>
                <select
                  value={minorityCommunity}
                  onChange={(e) => setMinorityCommunity(e.target.value as MinorityCommunity | 'prefer_not_to_say' | '')}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                >
                  <option value="">Select minority status</option>
                  <option value="none">{t('opt.religion.none')}</option>
                  <option value="Muslim">{t('opt.religion.muslim')}</option>
                  <option value="Christian">{t('opt.religion.christian')}</option>
                  <option value="Sikh">{t('opt.religion.sikh')}</option>
                  <option value="Buddhist">{t('opt.religion.buddhist')}</option>
                  <option value="Jain">{t('opt.religion.jain')}</option>
                  <option value="Parsi">{t('opt.religion.parsi')}</option>
                  <option value="prefer_not_to_say">{t('opt.gender.prefer_not')}</option>
                </select>
              </div>

              {/* State of Domicile + Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.state_label')}
                  </label>
                  <select
                    value={domicileState}
                    onChange={(e) => setDomicileState(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  >
                    <option value="">Select state of domicile</option>
                    {INDIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Area (Rural / Urban)
                  </label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value as AreaType | 'prefer_not_to_say' | '')}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  >
                    <option value="">Select area</option>
                    <option value="rural">Rural</option>
                    <option value="urban">Urban</option>
                    <option value="prefer_not_to_say">{t('opt.gender.prefer_not')}</option>
                  </select>
                </div>
              </div>

              {/* Benchmark Disability (Tri-state) */}
              <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-text">
                      {t('onboard.pwd_title')}
                    </p>
                    <p className="text-[11px] text-text-muted">{t('onboard.pwd_sub')}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {(
                      [
                        { id: 'yes', text: t('onboard.yes') },
                        { id: 'no', text: t('onboard.no') },
                        { id: 'prefer_not_to_say', text: t('opt.gender.prefer_not') }
                      ] as { id: TriStateAnswer; text: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setHasDisability(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          hasDisability === opt.id
                            ? 'bg-action text-action-fg'
                            : 'bg-surface border border-border text-text-muted hover:text-text'
                        }`}
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </div>

                {hasDisability === 'yes' && (
                  <div className="pt-2 border-t border-border flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold text-text-muted">{t('onboard.pwd_pct')}</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={disabilityPercentage}
                      onChange={(e) => setDisabilityPercentage(parseInt(e.target.value, 10) || 40)}
                      className="w-20 px-2 py-1 rounded-lg border border-border-strong bg-surface text-text text-sm font-bold focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                    />
                    <span className="text-xs text-text-muted">{t('onboard.pwd_pct_hint')}</span>
                  </div>
                )}
              </div>

              {/* Annual Family Income */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.income_label')}
                </label>
                <select
                  value={incomeRange}
                  onChange={(e) => setIncomeRange(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                >
                  <option value="">Select annual family income bracket</option>
                  <option value="under-1.5L">{t('opt.income.under_1.5L')}</option>
                  <option value="under-2.5L">{t('opt.income.under_2.5L')}</option>
                  <option value="2.5L-4.5L">{t('opt.income.2.5L_4.5L')}</option>
                  <option value="4.5L-6L">{t('opt.income.4.5L_6L')}</option>
                  <option value="6L-8L">{t('opt.income.6L_8L')}</option>
                  <option value="above-8L">{t('opt.income.above_8L')}</option>
                  <option value="prefer_not_to_say">{t('opt.gender.prefer_not')}</option>
                </select>
              </div>

              {/* Navigation */}
              <div className="pt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-border-strong bg-surface text-text font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-surface-subtle cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('btn.back')}</span>
                </button>
                <button
                  type="submit"
                  disabled={!isStep2Valid || saving}
                  className={`min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-card ${
                    isStep2Valid && !saving
                      ? 'bg-action hover:bg-action-hover text-action-fg cursor-pointer'
                      : 'bg-surface-subtle text-text-muted border border-border cursor-not-allowed'
                  }`}
                >
                  <span>{saving ? t('btn.saving') : t('onboard.next_step3')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </form>
          </div>
        )}

        {/* ================= STEP 3: ACADEMIC DETAILS ================= */}
        {currentStep === 3 && (
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-6 animate-fade-in">
            <div className="border-b border-border pb-4">
              <h2 className="text-lg font-bold text-text flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary-text" />
                <span>{t('onboard.step3_heading')}</span>
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                {t('onboard.step3_sub')}
              </p>
            </div>

            <form onSubmit={handleNextStep3} className="space-y-5">
              
              {/* Current Level */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.study_level_label')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'class-9-10', label: t('opt.level.class_9_10') },
                    { id: 'class-11-12', label: t('opt.level.class_11_12') },
                    { id: 'UG', label: t('opt.level.ug') },
                    { id: 'PG', label: t('opt.level.pg') },
                    { id: 'diploma', label: t('opt.level.diploma') },
                    { id: 'PhD', label: t('opt.level.phd') }
                  ].map(lvl => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setAcademicLevel(lvl.id)}
                      className={`min-h-[44px] py-2 px-3 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                        academicLevel === lvl.id
                          ? 'border-action bg-action-soft text-text ring-2 ring-focus-ring/30'
                          : 'border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional School Class & Institute Type */}
              {(academicLevel === 'class-9-10' || academicLevel === 'class-11-12') && (
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Exact Class
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(academicLevel === 'class-9-10' ? [9, 10] : [11, 12]).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setSchoolClass(cls)}
                        className={`min-h-[40px] rounded-xl border text-xs font-bold cursor-pointer ${
                          schoolClass === cls
                            ? 'border-action bg-action-soft text-text'
                            : 'border-border bg-surface text-text-muted hover:text-text'
                        }`}
                      >
                        Class {cls}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Course Name */}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t('onboard.course_label')}
                </label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder={t('onboard.course_placeholder')}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                />
              </div>

              {/* Institution Name & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.institute_label')}
                  </label>
                  <input
                    type="text"
                    value={institute}
                    onChange={(e) => setInstitute(e.target.value)}
                    placeholder={t('onboard.institute_placeholder')}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Institution Type
                  </label>
                  <select
                    value={instituteType}
                    onChange={(e) => setInstituteType(e.target.value as InstituteType | '')}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  >
                    <option value="">Select type</option>
                    <option value="govt">Government</option>
                    <option value="aided">Government-Aided</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              </div>

              {/* Score / Percentage or CGPA */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.marks_label')} ({lastExamScale === 'percentage' ? '%' : lastExamScale === 'cgpa_10' ? 'CGPA /10' : 'CGPA /4'})
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max={lastExamScale === 'cgpa_4' ? 4 : lastExamScale === 'cgpa_10' ? 10 : 100}
                      value={percentageOrCGPA}
                      onChange={(e) => setPercentageOrCGPA(e.target.value)}
                      placeholder={lastExamScale === 'percentage' ? '82.5' : '8.4'}
                      required
                      className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden font-bold"
                    />
                    <select
                      value={lastExamScale}
                      onChange={(e) => setLastExamScale(e.target.value as MarksScale)}
                      className="min-h-[44px] px-2 rounded-xl border border-border-strong bg-surface text-text text-xs font-semibold focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                    >
                      <option value="percentage">%</option>
                      <option value="cgpa_10">/10</option>
                      <option value="cgpa_4">/4</option>
                    </select>
                  </div>
                  <p className="text-[10px] text-text-muted">{t('onboard.marks_hint')}</p>
                </div>

                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.last_exam_label')}
                  </label>
                  <input
                    type="text"
                    value={lastExamPassed}
                    onChange={(e) => setLastExamPassed(e.target.value)}
                    placeholder={t('onboard.last_exam_placeholder')}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.passing_year_label')}
                  </label>
                  <select
                    value={yearOfPassing}
                    onChange={(e) => setYearOfPassing(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                  >
                    {['2025', '2024', '2023', '2022', '2021', '2020'].map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Navigation */}
              <div className="pt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-border-strong bg-surface text-text font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-surface-subtle cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('btn.back')}</span>
                </button>
                <button
                  type="submit"
                  disabled={!isStep3Valid || saving}
                  className={`min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-card ${
                    isStep3Valid && !saving
                      ? 'bg-action hover:bg-action-hover text-action-fg cursor-pointer'
                      : 'bg-surface-subtle text-text-muted border border-border cursor-not-allowed'
                  }`}
                >
                  <span>{saving ? t('btn.saving') : t('onboard.review_confirm_btn')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </form>
          </div>
        )}

        {/* ================= STEP 4: REVIEW & CONFIRM ================= */}
        {currentStep === 4 && (
          <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-6 animate-fade-in">
            <div className="border-b border-border pb-4">
              <h2 className="text-lg font-bold text-text flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success-text" />
                <span>{t('onboard.step4_heading')}</span>
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                {t('onboard.step4_sub')}
              </p>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              
              {/* Personal Card */}
              <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-2">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-bold text-text flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4 text-primary-text" />
                    {t('onboard.review_personal')}
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setCurrentStep(1)} 
                    className="text-xs font-bold text-primary-text underline hover:opacity-80 cursor-pointer"
                  >
                    {t('btn.edit')}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-text-muted">
                  <div><span>{t('onboard.field_name')}</span> <strong className="text-text">{fullName}</strong></div>
                  <div><span>{t('onboard.field_father')}</span> <strong className="text-text">{fatherName}</strong></div>
                  <div><span>{t('onboard.field_phone')}</span> <strong className="text-text">+91 {phone}</strong></div>
                  <div><span>{t('onboard.field_dob')}</span> <strong className="text-text">{formatDate(dob)} ({formatNumber(calculateAge(dob))} {t('onboard.yrs')})</strong></div>
                </div>
              </div>

              {/* Background Card */}
              <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-2">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-bold text-text flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-primary-text" />
                    {t('onboard.review_background')}
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setCurrentStep(2)} 
                    className="text-xs font-bold text-primary-text underline hover:opacity-80 cursor-pointer"
                  >
                    {t('btn.edit')}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-text-muted">
                  <div><span>{t('onboard.field_gender')}</span> <strong className="text-text">{getGenderLabel(gender)}</strong></div>
                  <div><span>{t('onboard.field_category')}</span> <strong className="text-text">{category}</strong></div>
                  <div><span>{t('onboard.field_state')}</span> <strong className="text-text">{domicileState}</strong></div>
                  <div><span>{t('onboard.field_income')}</span> <strong className="text-text">{getIncomeLabel(incomeRange)}</strong></div>
                  <div><span>{t('onboard.field_religion')}</span> <strong className="text-text">{getMinorityLabel(minorityCommunity)}</strong></div>
                  <div><span>{t('onboard.field_disability')}</span> <strong className="text-text">{hasDisability === 'yes' ? `${formatNumber(disabilityPercentage)}%` : hasDisability === 'prefer_not_to_say' ? 'Prefer not to say' : t('onboard.no')}</strong></div>
                </div>
              </div>

              {/* Academic Card */}
              <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-2">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-bold text-text flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-primary-text" />
                    {t('onboard.review_academic')}
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setCurrentStep(3)} 
                    className="text-xs font-bold text-primary-text underline hover:opacity-80 cursor-pointer"
                  >
                    {t('btn.edit')}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-text-muted">
                  <div><span>{t('onboard.field_level')}</span> <strong className="text-text">{getLevelLabel(academicLevel)}</strong></div>
                  <div><span>{t('onboard.field_course')}</span> <strong className="text-text">{course}</strong></div>
                  <div className="sm:col-span-2"><span>{t('onboard.field_institute')}</span> <strong className="text-text">{institute}</strong></div>
                  <div><span>{t('onboard.field_marks')}</span> <strong className="text-text font-extrabold">{percentageOrCGPA}{lastExamScale === 'cgpa_10' ? ' CGPA / 10' : lastExamScale === 'cgpa_4' ? ' CGPA / 4' : '%'}</strong></div>
                  <div><span>{t('onboard.field_passing_year')}</span> <strong className="text-text">{yearOfPassing} ({lastExamPassed})</strong></div>
                </div>
              </div>

            </div>

            {/* Declaration Checkbox */}
            <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-2">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={declarationChecked}
                  onChange={(e) => setDeclarationChecked(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded accent-primary focus:ring-focus-ring cursor-pointer"
                />
                <span className="text-xs leading-relaxed text-text-muted">
                  {t('onboard.declaration')}
                </span>
              </label>
            </div>

            {/* Final Action Buttons */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-border-strong bg-surface text-text font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-surface-subtle cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('btn.back')}</span>
              </button>
              <button
                type="button"
                onClick={handleFinish}
                disabled={!declarationChecked || saving}
                className={`min-h-[44px] px-7 py-3 rounded-xl font-extrabold text-sm flex items-center gap-2 transition-all shadow-card ${
                  declarationChecked && !saving
                    ? 'bg-action hover:bg-action-hover text-action-fg cursor-pointer'
                    : 'bg-surface-subtle text-text-muted border border-border cursor-not-allowed'
                }`}
              >
                <ShieldCheck className="w-5 h-5" />
                <span>{saving ? t('onboard.finalizing') : t('onboard.unlock_btn')}</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
