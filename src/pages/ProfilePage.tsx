import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  GraduationCap,
  MapPin,
  Users,
  Sparkles,
  Trash2,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  IndianRupee,
  Save,
  Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  StudentProfile,
  EducationLevel,
  CategoryType,
  MinorityCommunity,
  CoveredOccupation,
  InstituteType,
  AreaType,
  MarksScale,
  TriStateAnswer,
  EntranceExamName,
  DisabilityType
} from '../types';
import { PrivacyNotice } from '../components/DisclaimerBanner';
import { useI18n } from '../context/LanguageContext';
import { formatNumber } from '../services/i18n';
import { calculateAge } from '../services/dataService';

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

interface TriStateSelectorProps {
  label: string;
  whyWeAsk: string;
  value: TriStateAnswer;
  onChange: (val: TriStateAnswer) => void;
  children?: React.ReactNode;
}

const TriStateField: React.FC<TriStateSelectorProps> = ({
  label,
  whyWeAsk,
  value,
  onChange,
  children
}) => {
  const options: { id: TriStateAnswer; text: string }[] = [
    { id: 'yes', text: 'Yes' },
    { id: 'no', text: 'No' },
    { id: 'prefer_not_to_say', text: 'Prefer not to say' }
  ];

  return (
    <div className="p-4 rounded-2xl border border-border bg-surface-subtle space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="text-xs sm:text-sm font-bold text-text">{label}</div>
          <p className="text-xs text-text-muted leading-relaxed">
            <span className="font-semibold text-primary-text">Why we ask: </span>
            {whyWeAsk}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 shrink-0" role="radiogroup" aria-label={label}>
          {options.map((opt) => {
            const active = value === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange(opt.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-action text-action-fg border-action shadow-2xs'
                    : 'bg-surface text-text-muted border-border hover:border-border-strong hover:text-text'
                }`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>
      </div>
      {children}
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, updateProfile, clearAllData, profileCompletionPercentage } = useApp();
  const { t, lang } = useI18n();

  const [activeStep, setActiveStep] = useState(0);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  const [formData, setFormData] = useState<StudentProfile>(() => {
    if (profile) return profile;
    return {
      personal: {
        name: user?.name || '',
        dob: user?.dob || '',
        gender: '',
        mobile: user?.mobile || '',
        email: user?.email || ''
      },
      education: {
        level: '',
        schoolClass: null,
        course: '',
        college: '',
        instituteType: '',
        yearOfStudy: '',
        percentageClass10: null,
        percentageClass12: null,
        currentMarksOrCGPA: null,
        lastExamScale: 'percentage',
        lastExamPercentage: null,
        entranceExamName: '',
        entranceExamRank: null,
        receivingOtherScholarship: ''
      },
      domicile: {
        state: '',
        area: '',
        isWestBengalResident: false
      },
      family: {
        annualIncome: null,
        incomeRange: '',
        incomePreferNotToSay: false
      },
      category: '',
      minorityCommunity: '',
      special: {
        hasDisability: '',
        disabilityType: '',
        disabilityPercentage: null,
        isOrphan: '',
        isDefenceWard: '',
        isFreedomFighterWard: '',
        isFirstGenLearner: '',
        isCoveredOccupationWard: '',
        parentOccupation: '',
        isBplOrRation: '',
        isHosteller: '',
        isSingleGirlChild: '',
        isSportsperson: '',
        isKanyashreeBeneficiary: ''
      }
    };
  });

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleChange = (updater: (prev: StudentProfile) => StudentProfile) => {
    setFormData((prev) => {
      const updated = updater(prev);
      Promise.resolve().then(() => {
        updateProfile(updated);
      });
      return updated;
    });
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 1200);
  };

  const steps = [
    { title: t('profile.s0_title'), subtitle: 'Name, DOB & gender', icon: User },
    { title: t('profile.s1_title'), subtitle: 'Level, marks & exams', icon: GraduationCap },
    { title: t('profile.s2_title'), subtitle: 'State & urban/rural', icon: MapPin },
    { title: t('profile.s3_title'), subtitle: 'Annual household income', icon: IndianRupee },
    { title: t('profile.s4_title'), subtitle: 'Category & minority', icon: Users },
    { title: t('profile.s5_title'), subtitle: 'Disability & special criteria', icon: Sparkles }
  ];

  const calculatedAge = formData.personal.dob ? calculateAge(formData.personal.dob) : null;
  const level = formData.education.level;
  const showSchoolClass = level === 'school';
  const showYearOfStudy = level === 'diploma' || level === 'UG' || level === 'PG' || level === 'research';
  const showClass10Field =
    level === 'diploma' ||
    level === 'UG' ||
    level === 'PG' ||
    (level === 'school' && (formData.education.schoolClass === 11 || formData.education.schoolClass === 12));
  const showClass12Field = level === 'UG' || level === 'PG' || level === 'research' || level === 'diploma';
  const showEntranceExam = level === 'diploma' || level === 'UG' || level === 'PG' || level === 'research';
  const showSingleGirlChild = formData.personal.gender !== 'male';
  const showKanyashree =
    formData.domicile.state === 'West Bengal' && formData.personal.gender !== 'male';

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-sm focus:ring-2 focus:ring-focus-ring focus:outline-hidden';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24 lg:pb-12">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-border">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className={`text-2xl sm:text-3xl font-extrabold text-text ${lang === 'en' ? 'tracking-tight' : ''}`}>
              {t('profile.title')}
            </h1>
            {showSavedFeedback && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-success-text bg-success-soft border border-success-border px-2.5 py-0.5 rounded-md">
                <Save className="w-3 h-3" /> {t('profile.autosaved')}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            {t('profile.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <PrivacyNotice />
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-danger-border bg-danger-soft text-xs font-semibold text-danger-text hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('profile.clear_data')}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar Header */}
      <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 shadow-card">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-2">
          <span className="text-text-muted">
            {t('profile.completion')}{' '}
            <strong className="text-primary-text">{formatNumber(profileCompletionPercentage)}%</strong>
          </span>
          <span className="text-text-muted">
            {t('profile.step_of', { step: activeStep + 1, total: steps.length })}
          </span>
        </div>
        <div className="w-full bg-surface-subtle h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-action h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, profileCompletionPercentage)}%` }}
          />
        </div>
      </div>

      {/* Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Desktop Vertical Stepper */}
        <aside className="hidden lg:block bg-surface rounded-2xl border border-border p-4 space-y-1.5 shadow-card sticky top-20">
          <div className="text-xs font-bold uppercase tracking-wider text-text-muted px-3 py-2">
            {t('profile.sections')}
          </div>
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const isCurrent = activeStep === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-action-soft text-text border border-action font-semibold shadow-2xs'
                    : 'text-text-muted hover:bg-surface-subtle hover:text-text border border-transparent'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                    isCurrent ? 'bg-action text-action-fg' : 'bg-surface-subtle text-text-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm truncate">{s.title}</div>
                  <div className="text-[11px] opacity-80 truncate">{s.subtitle}</div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Mobile Horizontal Stepper Indicator */}
        <div className="lg:hidden flex items-center justify-between overflow-x-auto pb-1 gap-1.5 scrollbar-none">
          {steps.map((s, idx) => {
            const isCurrent = activeStep === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`flex-1 min-w-[78px] py-2 px-2 text-center rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isCurrent
                    ? 'bg-action text-action-fg'
                    : 'bg-surface border border-border text-text-muted'
                }`}
              >
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Main Step Form Card */}
        <div className="lg:col-span-3 bg-surface rounded-3xl border border-border p-5 sm:p-8 space-y-6 shadow-card">
          {/* STEP 0: Personal & Basics */}
          {activeStep === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-border pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                  <User className="w-5 h-5 text-primary-text" />
                  <span>{t('profile.personal_head')}</span>
                </h2>
                <p className="text-xs text-text-muted mt-1">{t('profile.personal_desc')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('profile.name_class10')}
                  </label>
                  <input
                    type="text"
                    value={formData.personal.name}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        personal: { ...p.personal, name: e.target.value }
                      }))
                    }
                    placeholder={t('onboard.fullname_placeholder')}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs sm:text-sm font-semibold text-text-muted">
                      {t('onboard.dob_label')}
                    </label>
                    {calculatedAge !== null && calculatedAge > 0 && calculatedAge < 100 && (
                      <span className="text-xs font-bold text-primary-text">
                        Age: {formatNumber(calculatedAge)} yrs
                      </span>
                    )}
                  </div>
                  <input
                    type="date"
                    value={formData.personal.dob}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        personal: { ...p.personal, dob: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('onboard.gender_label')}
                  </label>
                  <select
                    value={formData.personal.gender}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        personal: { ...p.personal, gender: e.target.value as StudentProfile['personal']['gender'] }
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="">{t('opt.gender.select')}</option>
                    <option value="female">{t('opt.gender.female_girl')}</option>
                    <option value="male">{t('opt.gender.male')}</option>
                    <option value="other">{t('opt.gender.trans_other')}</option>
                    <option value="prefer_not_to_say">{t('opt.gender.prefer_not')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Mobile Number (10 digits)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.personal.mobile}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        personal: { ...p.personal, mobile: e.target.value.replace(/\D/g, '') }
                      }))
                    }
                    placeholder={t('profile.mobile_10digit')}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('profile.email_optional')}
                  </label>
                  <input
                    type="email"
                    value={formData.personal.email || ''}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        personal: { ...p.personal, email: e.target.value }
                      }))
                    }
                    placeholder="student@example.com"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Academic (Conditional Fields) */}
          {activeStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-border pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary-text" />
                  <span>{t('profile.edu_head')}</span>
                </h2>
                <p className="text-xs text-text-muted mt-1">{t('profile.edu_desc')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Current Level */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('profile.study_level')}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'school', label: 'School (Class 9–12)' },
                      { id: 'diploma', label: t('opt.level.diploma_short') },
                      { id: 'UG', label: t('opt.level.ug_short') },
                      { id: 'PG', label: t('opt.level.pg_short') },
                      { id: 'research', label: t('opt.level.research_short') }
                    ].map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() =>
                          handleChange((p) => ({
                            ...p,
                            education: {
                              ...p.education,
                              level: lvl.id as EducationLevel,
                              schoolClass: lvl.id === 'school' ? p.education.schoolClass : null
                            }
                          }))
                        }
                        className={`min-h-[44px] p-2.5 rounded-xl border text-xs sm:text-sm font-semibold text-center transition-colors cursor-pointer ${
                          level === lvl.id
                            ? 'bg-action text-action-fg border-action shadow-2xs'
                            : 'bg-surface-subtle text-text-muted border-border hover:border-border-strong hover:text-text'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conditional School Class (9-12) */}
                {showSchoolClass && (
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs sm:text-sm font-semibold text-text-muted">
                      Current Class (Standard)
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[9, 10, 11, 12].map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() =>
                            handleChange((p) => ({
                              ...p,
                              education: { ...p.education, schoolClass: cls }
                            }))
                          }
                          className={`min-h-[42px] rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                            formData.education.schoolClass === cls
                              ? 'bg-action text-action-fg border-action'
                              : 'bg-surface-subtle text-text-muted border-border hover:text-text'
                          }`}
                        >
                          Class {cls}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Course / Stream */}
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {showSchoolClass ? 'Stream / Subjects (e.g. Science PCM, Arts)' : t('profile.course_name')}
                  </label>
                  <input
                    type="text"
                    value={formData.education.course}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        education: { ...p.education, course: e.target.value }
                      }))
                    }
                    placeholder={
                      showSchoolClass ? 'e.g. Science (PCM/PCB), Commerce, Arts' : 'e.g. B.Tech CSE, MBBS, B.Sc Physics, M.Sc'
                    }
                    className={inputClass}
                  />
                </div>

                {/* Year of study (Diploma/UG/PG/PhD) */}
                {showYearOfStudy && (
                  <div className="space-y-1.5">
                    <label className="text-xs sm:text-sm font-semibold text-text-muted">
                      Current Year of Study
                    </label>
                    <select
                      value={formData.education.yearOfStudy || ''}
                      onChange={(e) =>
                        handleChange((p) => ({
                          ...p,
                          education: { ...p.education, yearOfStudy: e.target.value }
                        }))
                      }
                      className={inputClass}
                    >
                      <option value="">Select year</option>
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="5th Year / Research">5th Year / Research</option>
                    </select>
                  </div>
                )}

                {/* Institute Type */}
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Institution Type
                  </label>
                  <select
                    value={formData.education.instituteType || ''}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        education: { ...p.education, instituteType: e.target.value as InstituteType | '' }
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="">Select institution type</option>
                    <option value="govt">Government School / College / University</option>
                    <option value="aided">Government-Aided Institution</option>
                    <option value="private">Private / Self-Financing Institution</option>
                  </select>
                </div>

                {/* Institution Name */}
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('profile.college_name')}
                  </label>
                  <input
                    type="text"
                    value={formData.education.college}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        education: { ...p.education, college: e.target.value }
                      }))
                    }
                    placeholder={t('onboard.institute_placeholder')}
                    className={inputClass}
                  />
                </div>

                {/* Last Exam Scale & Score */}
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Last Qualifying Exam Scale
                  </label>
                  <select
                    value={formData.education.lastExamScale || 'percentage'}
                    onChange={(e) => {
                      const newScale = e.target.value as MarksScale;
                      handleChange((p) => {
                        const raw = p.education.currentMarksOrCGPA;
                        const pct =
                          raw && raw > 0
                            ? newScale === 'cgpa_4'
                              ? Number(((raw / 4) * 100).toFixed(2))
                              : newScale === 'cgpa_10'
                                ? Number((raw * 9.5).toFixed(2))
                                : raw
                            : null;
                        return {
                          ...p,
                          education: {
                            ...p.education,
                            lastExamScale: newScale,
                            lastExamPercentage: pct
                          }
                        };
                      });
                    }}
                    className={inputClass}
                  >
                    <option value="percentage">Percentage (out of 100%)</option>
                    <option value="cgpa_10">CGPA (10-point scale)</option>
                    <option value="cgpa_4">CGPA (4-point scale)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs sm:text-sm font-semibold text-text-muted">
                      Last Qualifying Exam Score
                    </label>
                    {formData.education.lastExamScale !== 'percentage' &&
                      formData.education.lastExamPercentage != null && (
                        <span className="text-[11px] font-bold text-primary-text">
                          ≈ {formData.education.lastExamPercentage}%
                        </span>
                      )}
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={
                      formData.education.lastExamScale === 'cgpa_4'
                        ? 4
                        : formData.education.lastExamScale === 'cgpa_10'
                          ? 10
                          : 100
                    }
                    value={formData.education.currentMarksOrCGPA ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value ? parseFloat(e.target.value) : null;
                      handleChange((p) => {
                        const sc = p.education.lastExamScale || 'percentage';
                        const pct =
                          raw != null && raw > 0
                            ? sc === 'cgpa_4'
                              ? Number(((raw / 4) * 100).toFixed(2))
                              : sc === 'cgpa_10'
                                ? Number((raw * 9.5).toFixed(2))
                                : raw
                            : null;
                        return {
                          ...p,
                          education: {
                            ...p.education,
                            currentMarksOrCGPA: raw,
                            lastExamPercentage: pct
                          }
                        };
                      });
                    }}
                    placeholder={
                      formData.education.lastExamScale === 'cgpa_10'
                        ? 'e.g. 8.4'
                        : formData.education.lastExamScale === 'cgpa_4'
                          ? 'e.g. 3.6'
                          : 'e.g. 76.5'
                    }
                    className={inputClass}
                  />
                </div>

                {/* Conditional Class 10 & Class 12 % */}
                {showClass10Field && (
                  <div className="space-y-1.5">
                    <label className="text-xs sm:text-sm font-semibold text-text-muted">
                      {t('profile.class10_pct')}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={formData.education.percentageClass10 ?? ''}
                      onChange={(e) =>
                        handleChange((p) => ({
                          ...p,
                          education: {
                            ...p.education,
                            percentageClass10: e.target.value ? parseFloat(e.target.value) : null
                          }
                        }))
                      }
                      placeholder="e.g. 78.5"
                      className={inputClass}
                    />
                  </div>
                )}

                {showClass12Field && (
                  <div className="space-y-1.5">
                    <label className="text-xs sm:text-sm font-semibold text-text-muted">
                      {t('profile.class12_pct')}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={formData.education.percentageClass12 ?? ''}
                      onChange={(e) =>
                        handleChange((p) => ({
                          ...p,
                          education: {
                            ...p.education,
                            percentageClass12: e.target.value ? parseFloat(e.target.value) : null
                          }
                        }))
                      }
                      placeholder="e.g. 84.0"
                      className={inputClass}
                    />
                  </div>
                )}

                {/* Conditional Entrance Exam & Rank */}
                {showEntranceExam && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs sm:text-sm font-semibold text-text-muted">
                        Entrance Exam Qualified
                      </label>
                      <select
                        value={formData.education.entranceExamName || ''}
                        onChange={(e) =>
                          handleChange((p) => ({
                            ...p,
                            education: {
                              ...p.education,
                              entranceExamName: e.target.value as EntranceExamName,
                              entranceExamRank:
                                e.target.value === 'none' || e.target.value === ''
                                  ? null
                                  : p.education.entranceExamRank
                            }
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Select entrance exam</option>
                        <option value="none">None / Direct Admission</option>
                        <option value="JEE">JEE Main / Advanced</option>
                        <option value="NEET">NEET UG / PG</option>
                        <option value="CUET">CUET</option>
                        <option value="WBJEE">WBJEE</option>
                        <option value="GATE">GATE</option>
                        <option value="NET">UGC-NET / CSIR-NET</option>
                        <option value="CLAT">CLAT</option>
                        <option value="others">Others</option>
                      </select>
                    </div>

                    {formData.education.entranceExamName &&
                      formData.education.entranceExamName !== 'none' && (
                        <div className="space-y-1.5">
                          <label className="text-xs sm:text-sm font-semibold text-text-muted">
                            {formData.education.entranceExamName} Rank / Score
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={formData.education.entranceExamRank ?? ''}
                            onChange={(e) =>
                              handleChange((p) => ({
                                ...p,
                                education: {
                                  ...p.education,
                                  entranceExamRank: e.target.value ? parseInt(e.target.value, 10) : null
                                }
                              }))
                            }
                            placeholder="e.g. 4520"
                            className={inputClass}
                          />
                        </div>
                      )}
                  </>
                )}

                {/* Other Scholarship Currently Received */}
                <div className="sm:col-span-2 pt-2">
                  <TriStateField
                    label="Are you currently receiving any other scholarship?"
                    whyWeAsk="Many central and state scholarships prohibit receiving multiple government scholarships for the same academic year."
                    value={formData.education.receivingOtherScholarship || ''}
                    onChange={(val) =>
                      handleChange((p) => ({
                        ...p,
                        education: { ...p.education, receivingOtherScholarship: val }
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Domicile & Area */}
          {activeStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-border pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary-text" />
                  <span>{t('profile.domicile_head')}</span>
                </h2>
                <p className="text-xs text-text-muted mt-1">{t('profile.domicile_desc')}</p>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('profile.state_perm')}
                  </label>
                  <select
                    value={formData.domicile.state}
                    onChange={(e) => {
                      const val = e.target.value;
                      handleChange((p) => ({
                        ...p,
                        domicile: {
                          ...p.domicile,
                          state: val,
                          isWestBengalResident: val === 'West Bengal'
                        }
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="">Select state of domicile</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Area: Rural / Urban */}
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Area of Residence
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'rural', label: 'Rural' },
                        { id: 'urban', label: 'Urban' },
                        { id: 'prefer_not_to_say', label: 'Prefer not to say' }
                      ] as { id: AreaType | 'prefer_not_to_say'; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          handleChange((p) => ({
                            ...p,
                            domicile: { ...p.domicile, area: opt.id }
                          }))
                        }
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                          formData.domicile.area === opt.id
                            ? 'bg-action text-action-fg border-action'
                            : 'bg-surface-subtle text-text-muted border-border hover:border-border-strong hover:text-text'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Family Income */}
          {activeStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-border pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-primary-text" />
                  <span>{t('profile.income_head')}</span>
                </h2>
                <p className="text-xs text-text-muted mt-1">{t('profile.income_desc')}</p>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    {t('profile.income_exact')}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted font-bold">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="5000"
                      min="0"
                      disabled={Boolean(formData.family.incomePreferNotToSay)}
                      value={formData.family.annualIncome ?? ''}
                      onChange={(e) => {
                        const val = e.target.value ? parseInt(e.target.value, 10) : null;
                        handleChange((p) => ({
                          ...p,
                          family: {
                            annualIncome: val,
                            incomeRange: '',
                            incomePreferNotToSay: false
                          }
                        }));
                      }}
                      placeholder="e.g. 180000"
                      className={`${inputClass} pl-8 disabled:opacity-50`}
                    />
                  </div>
                  <p className="text-[11px] text-text-muted">{t('profile.income_sdo_note')}</p>
                </div>

                {/* Income Ranges + Prefer Not To Say */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-muted">
                    Or select an income bracket
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { range: 'under-1L', label: 'Under ₹1,00,000', note: 'Covers all ₹1L+ ceilings' },
                      { range: '1L-2.5L', label: '₹1,00,000 – ₹2,50,000', note: 'Post-matric & SVMCM slab' },
                      { range: '2.5L-4.5L', label: '₹2,50,001 – ₹4,50,000', note: 'CSSS / Ishan Uday slab' },
                      { range: '4.5L-6L', label: '₹4,50,001 – ₹6,00,000', note: 'Private CSR merit schemes' },
                      { range: '6L-8L', label: '₹6,00,001 – ₹8,00,000', note: 'AICTE Pragati / EWS slab' },
                      { range: 'above-8L', label: 'Above ₹8,00,000', note: 'Non-income-capped schemes' }
                    ].map((b) => {
                      const active =
                        !formData.family.incomePreferNotToSay &&
                        formData.family.annualIncome === null &&
                        formData.family.incomeRange === b.range;
                      return (
                        <button
                          key={b.range}
                          type="button"
                          onClick={() =>
                            handleChange((p) => ({
                              ...p,
                              family: {
                                annualIncome: null,
                                incomeRange: b.range,
                                incomePreferNotToSay: false
                              }
                            }))
                          }
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-action-soft border-action text-text shadow-2xs'
                              : 'bg-surface-subtle border-border hover:border-border-strong text-text-muted hover:text-text'
                          }`}
                        >
                          <div className="text-xs font-bold text-text">{b.label}</div>
                          <div className="text-[11px] opacity-80">{b.note}</div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleChange((p) => ({
                        ...p,
                        family: {
                          annualIncome: null,
                          incomeRange: 'prefer_not_to_say',
                          incomePreferNotToSay: true
                        }
                      }))
                    }
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-bold text-center transition-colors cursor-pointer ${
                      formData.family.incomePreferNotToSay
                        ? 'bg-action text-action-fg border-action'
                        : 'bg-surface-subtle border-border text-text-muted hover:border-border-strong hover:text-text'
                    }`}
                  >
                    Prefer not to say (income-restricted schemes will show under "Check details")
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Social Category & Minority Community */}
          {activeStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-border pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary-text" />
                  <span>Social Category &amp; Minority Community</span>
                </h2>
                <p className="text-xs text-text-muted mt-1">{t('profile.cat_desc')}</p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Social Category
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        { id: 'General', label: t('opt.cat.general'), desc: t('profile.cat_gen_desc') },
                        { id: 'EWS', label: t('opt.cat.ews'), desc: t('profile.cat_ews_desc') },
                        { id: 'OBC-NCL', label: 'OBC-NCL (Non-Creamy Layer)', desc: t('profile.cat_obc_desc') },
                        { id: 'SC', label: t('opt.cat.sc'), desc: t('profile.cat_sc_desc') },
                        { id: 'ST', label: t('opt.cat.st'), desc: t('profile.cat_st_desc') },
                        { id: 'EBC', label: t('profile.cat_ebc_label'), desc: t('profile.cat_ebc_desc') },
                        { id: 'DNT', label: t('profile.cat_dnt_label'), desc: t('profile.cat_dnt_desc') },
                        {
                          id: 'prefer_not_to_say',
                          label: 'Prefer not to say',
                          desc: 'Category-restricted schemes will be placed in Check details.'
                        }
                      ] as { id: CategoryType | 'prefer_not_to_say'; label: string; desc: string }[]
                    ).map((cat) => {
                      const active =
                        formData.category === cat.id ||
                        (cat.id === 'OBC-NCL' && formData.category === 'OBC');
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            handleChange((p) => ({
                              ...p,
                              category: cat.id
                            }))
                          }
                          className={`min-h-[44px] p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-action text-action-fg border-action shadow-2xs'
                              : 'bg-surface-subtle border-border hover:border-border-strong text-text'
                          }`}
                        >
                          <div className="font-bold text-xs sm:text-sm">{cat.label}</div>
                          <div className={`text-[11px] mt-1 ${active ? 'opacity-90' : 'text-text-muted'}`}>
                            {cat.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Minority Community */}
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <label className="text-xs sm:text-sm font-semibold text-text-muted">
                    Minority Community (as notified under National Minority Commission Act)
                  </label>
                  <select
                    value={formData.minorityCommunity}
                    onChange={(e) =>
                      handleChange((p) => ({
                        ...p,
                        minorityCommunity: e.target.value as MinorityCommunity | 'prefer_not_to_say' | ''
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="">Select minority status</option>
                    <option value="none">None (Not a notified minority community)</option>
                    <option value="Muslim">Muslim</option>
                    <option value="Christian">Christian</option>
                    <option value="Sikh">Sikh</option>
                    <option value="Buddhist">Buddhist</option>
                    <option value="Jain">Jain</option>
                    <option value="Parsi">Parsi</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Special Criteria (Tri-state + Why We Ask + Conditional Sub-fields) */}
          {activeStep === 5 && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-border pb-3">
                <h2 className="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-text" />
                  <span>{t('profile.special_head')}</span>
                </h2>
                <p className="text-xs text-text-muted mt-1">{t('profile.special_desc')}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border flex items-start gap-2.5 text-xs text-text-muted">
                <Lock className="w-4 h-4 text-primary-text shrink-0 mt-0.5" />
                <span>
                  Sensitive details remain private to your account and are never shared. Choosing{' '}
                  <strong className="text-text">Prefer not to say</strong> keeps matching neutral under{' '}
                  <em>Check details</em>.
                </span>
              </div>

              <div className="space-y-3.5">
                {/* 1. Person with Disability (conditional type + %) */}
                <TriStateField
                  label="Person with disability (PwD)"
                  whyWeAsk="Required for central and state disability scholarships (typically ≥ 40% benchmark disability)."
                  value={formData.special.hasDisability}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: {
                        ...p.special,
                        hasDisability: val,
                        disabilityType: val === 'yes' ? p.special.disabilityType || '' : '',
                        disabilityPercentage: val === 'yes' ? p.special.disabilityPercentage ?? 40 : null
                      }
                    }))
                  }
                >
                  {formData.special.hasDisability === 'yes' && (
                    <div className="pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-muted">Disability Type</label>
                        <select
                          value={formData.special.disabilityType || ''}
                          onChange={(e) =>
                            handleChange((p) => ({
                              ...p,
                              special: { ...p.special, disabilityType: e.target.value as DisabilityType }
                            }))
                          }
                          className={inputClass}
                        >
                          <option value="">Select disability type</option>
                          <option value="visual">Visual impairment</option>
                          <option value="hearing">Hearing impairment</option>
                          <option value="locomotor">Locomotor / Orthopedic</option>
                          <option value="intellectual">Intellectual / Specific learning</option>
                          <option value="speech">Speech &amp; language</option>
                          <option value="multiple">Multiple disabilities</option>
                          <option value="other">Other benchmark disability</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-muted">Disability Percentage (%)</label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={formData.special.disabilityPercentage ?? ''}
                          onChange={(e) =>
                            handleChange((p) => ({
                              ...p,
                              special: {
                                ...p.special,
                                disabilityPercentage: e.target.value ? parseInt(e.target.value, 10) : null
                              }
                            }))
                          }
                          placeholder="e.g. 40"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}
                </TriStateField>

                {/* 2. Single Girl Child (shown unless gender === 'male') */}
                {showSingleGirlChild && (
                  <TriStateField
                    label="Single girl child in the family"
                    whyWeAsk="Unlocks dedicated schemes such as the UGC Savitribai Jyotirao Phule Single Girl Child Fellowship."
                    value={formData.special.isSingleGirlChild}
                    onChange={(val) =>
                      handleChange((p) => ({
                        ...p,
                        special: { ...p.special, isSingleGirlChild: val }
                      }))
                    }
                  />
                )}

                {/* 3. Orphan */}
                <TriStateField
                  label="Orphan / Loss of both parents"
                  whyWeAsk="Needed to match support schemes like AICTE Swanath and state orphan education grants."
                  value={formData.special.isOrphan}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isOrphan: val }
                    }))
                  }
                />

                {/* 4. Ward of Defence / Ex-servicemen / Police / Paramilitary */}
                <TriStateField
                  label="Ward of defence / ex-servicemen / police / paramilitary personnel"
                  whyWeAsk="Required for Prime Minister's Scholarship Scheme (PMSS) for CAPFs, Armed Forces & State Police wards."
                  value={formData.special.isDefenceWard}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isDefenceWard: val }
                    }))
                  }
                />

                {/* 5. Ward of Freedom Fighter */}
                <TriStateField
                  label="Ward or dependent of a freedom fighter"
                  whyWeAsk="Matches central and state educational welfare schemes reserved for freedom fighter dependents."
                  value={formData.special.isFreedomFighterWard}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isFreedomFighterWard: val }
                    }))
                  }
                />

                {/* 6. First-generation learner */}
                <TriStateField
                  label="First-generation learner"
                  whyWeAsk="Identifies eligibility for priority scholarships supporting students first in their family to attend college."
                  value={formData.special.isFirstGenLearner}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isFirstGenLearner: val }
                    }))
                  }
                />

                {/* 7. Parent in a covered occupation */}
                <TriStateField
                  label="Parent works in a covered occupation (construction, beedi, mining, sanitation, railway, artisan)"
                  whyWeAsk="Required for Labour Welfare & Ministry of Railways education grants for workers' children."
                  value={formData.special.isCoveredOccupationWard}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: {
                        ...p.special,
                        isCoveredOccupationWard: val,
                        parentOccupation: val === 'yes' ? p.special.parentOccupation || '' : ''
                      }
                    }))
                  }
                >
                  {formData.special.isCoveredOccupationWard === 'yes' && (
                    <div className="pt-3 border-t border-border space-y-1">
                      <label className="text-xs font-semibold text-text-muted">
                        Select Covered Parent Occupation
                      </label>
                      <select
                        value={formData.special.parentOccupation || ''}
                        onChange={(e) =>
                          handleChange((p) => ({
                            ...p,
                            special: {
                              ...p.special,
                              parentOccupation: e.target.value as CoveredOccupation | ''
                            }
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Choose occupation category</option>
                        <option value="construction">Construction worker</option>
                        <option value="beedi">Beedi worker</option>
                        <option value="mining">Mining / Non-coal mine worker</option>
                        <option value="sanitation">Sanitation / Unclean occupation worker</option>
                        <option value="railway">Railway employee (Grade Pay up to Level 5)</option>
                        <option value="artisan">Registered handloom weaver / Artisan</option>
                        <option value="cine">Cine worker</option>
                        <option value="other">Other covered labour occupation</option>
                      </select>
                    </div>
                  )}
                </TriStateField>

                {/* 8. BPL / Ration category */}
                <TriStateField
                  label="BPL / Antyodaya / Eligible ration card household"
                  whyWeAsk="Used by state and NGO scholarships to verify acute economic priority where required."
                  value={formData.special.isBplOrRation}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isBplOrRation: val }
                    }))
                  }
                />

                {/* 9. Hosteller */}
                <TriStateField
                  label="Hosteller (residing in a recognized school or college hostel)"
                  whyWeAsk="Many post-matric government schemes grant higher maintenance stipends to hostellers."
                  value={formData.special.isHosteller}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isHosteller: val }
                    }))
                  }
                />

                {/* 10. Kanyashree Beneficiary (conditional WB & non-male) */}
                {showKanyashree && (
                  <TriStateField
                    label="Registered Kanyashree beneficiary (West Bengal)"
                    whyWeAsk="Required for Kanyashree K1/K2 awards and SVMCM K3 postgraduate stipends in West Bengal."
                    value={formData.special.isKanyashreeBeneficiary}
                    onChange={(val) =>
                      handleChange((p) => ({
                        ...p,
                        special: { ...p.special, isKanyashreeBeneficiary: val }
                      }))
                    }
                  />
                )}

                {/* 11. Sportsperson */}
                <TriStateField
                  label="State or National-level sportsperson"
                  whyWeAsk="Qualifies applicants for Sports Authority of India (SAI) and athletic merit scholarships."
                  value={formData.special.isSportsperson}
                  onChange={(val) =>
                    handleChange((p) => ({
                      ...p,
                      special: { ...p.special, isSportsperson: val }
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="pt-6 border-t border-border flex items-center justify-between gap-4">
            {activeStep > 0 ? (
              <button
                type="button"
                onClick={() => setActiveStep((prev) => prev - 1)}
                className="min-h-[44px] py-2.5 px-5 rounded-xl border border-border-strong font-semibold text-xs sm:text-sm text-text hover:bg-surface-subtle transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('btn.back')}</span>
              </button>
            ) : (
              <div />
            )}

            {activeStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveStep((prev) => prev + 1)}
                className="min-h-[44px] py-2.5 px-6 rounded-xl font-bold text-xs sm:text-sm bg-action hover:bg-action-hover text-action-fg shadow-card flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{t('profile.next_step_btn', { title: steps[activeStep + 1].title })}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="min-h-[44px] py-2.5 px-6 rounded-xl font-extrabold text-xs sm:text-sm bg-action hover:bg-action-hover text-action-fg shadow-card flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t('profile.view_matched')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for "Clear my data" */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-surface rounded-3xl p-6 sm:p-8 max-w-md w-full border border-border shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-danger-soft text-danger-text flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-text">{t('profile.wipe_title')}</h3>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">{t('profile.wipe_desc')}</p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-border-strong text-xs sm:text-sm font-semibold text-text hover:bg-surface-subtle cursor-pointer"
              >
                {t('btn.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClearOpen(false);
                  navigate('/');
                }}
                className="flex-1 py-2.5 rounded-xl bg-danger-soft border border-danger-border text-danger-text text-xs sm:text-sm font-bold hover:opacity-90 cursor-pointer"
              >
                {t('profile.wipe_confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
