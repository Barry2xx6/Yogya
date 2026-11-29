/**
 * @file i18n.ts
 * Trilingual translation dictionary and formatting utilities for Yogya.
 * Supports English ('en'), Hindi ('hi'), and Bangla ('bn').
 *
 * STRICT RULES:
 * 1. Never translate the brand name "Yogya".
 * 2. Never translate scholarship / scheme / provider names (Swami Vivekananda, Kanyashree, NSP, Reliance, Tata, etc.).
 * 3. Always use Latin digits (0-9) in all three languages via Intl.NumberFormat('en-IN-u-nu-latn').
 */

import type { LanguageCode, LocalizedText } from '../types';

export type TranslationEntry = {
  en: string;
  hi: string;
  bn: string;
};

export const translations = {
  // Brand & Common
  'brand.tagline': {
    en: 'Find every scholarship you deserve.',
    hi: 'हर वह छात्रवृत्ति खोजें जिसके आप हकदार हैं।',
    bn: 'আপনার প্রাপ্য প্রতিটি বৃত্তি খুঁজে নিন।'
  },
  'brand.country': {
    en: 'INDIA',
    hi: 'भारत',
    bn: 'ভারত'
  },
  'app.initializing': {
    en: 'Initializing Yogya Portal...',
    hi: 'Yogya पोर्टल प्रारंभ हो रहा है...',
    bn: 'Yogya পোর্টাল চালু হচ্ছে...'
  },

  // Navigation
  'nav.home': { en: 'Home', hi: 'होम', bn: 'হোম' },
  'nav.dashboard': { en: 'Dashboard', hi: 'डैशबोर्ड', bn: 'ড্যাশবোর্ড' },
  'nav.scholarships': { en: 'Scholarships', hi: 'छात्रवृत्तियां', bn: 'বৃত্তি' },
  'nav.schemes': { en: 'Schemes', hi: 'योजनाएं', bn: 'প্রকল্প' },
  'nav.documents': { en: 'My Documents', hi: 'मेरे दस्तावेज़', bn: 'আমার নথিপত্র' },
  'nav.documents_short': { en: 'Documents', hi: 'दस्तावेज़', bn: 'নথিপত্র' },
  'nav.profile': { en: 'My Profile', hi: 'मेरी प्रोफाइल', bn: 'আমার প্রোফাইল' },
  'nav.profile_short': { en: 'Profile', hi: 'प्रोफाइल', bn: 'প্রোফাইল' },
  'nav.saved': { en: 'Saved', hi: 'सेव की गई', bn: 'সংরক্ষিত' },
  'nav.settings': { en: 'Settings', hi: 'सेटिंग्स', bn: 'সেটিংস' },
  'nav.login': { en: 'Log in', hi: 'लॉग इन', bn: 'লগ ইন' },
  'nav.signup': { en: 'Sign up', hi: 'साइन अप', bn: 'সাইন আপ' },
  'nav.logout': { en: 'Log out', hi: 'लॉग आउट', bn: 'লগ আউট' },
  'nav.verified_profile': { en: 'Verified Profile', hi: 'सत्यापित प्रोफाइल', bn: 'যাচাইকৃত প্রোফাইল' },
  'nav.incomplete_profile': { en: 'Profile Incomplete', hi: 'अपूर्ण प्रोफाइल', bn: 'অসম্পূর্ণ প্রোফাইল' },
  'nav.step_incomplete': {
    en: 'Step {step}/4 Incomplete',
    hi: 'चरण {step}/4 अपूर्ण',
    bn: 'ধাপ {step}/4 অসম্পূর্ণ'
  },
  'nav.complete_onboarding': {
    en: 'Complete Onboarding (Step {step})',
    hi: 'ऑनबोर्डिंग पूर्ण करें (चरण {step})',
    bn: 'অনবোর্ডিং সম্পূর্ণ করুন (ধাপ {step})'
  },
  'nav.email_verified': { en: 'Email Verified', hi: 'ईमेल सत्यापित', bn: 'ইমেল যাচাইকৃত' },
  'nav.email_unverified': { en: 'Email Unverified', hi: 'ईमेल असत्यापित', bn: 'ইমেল অযাচাইকৃত' },
  'nav.lang_switcher_title': {
    en: 'Change Language',
    hi: 'भाषा बदलें',
    bn: 'ভাষা পরিবর্তন করুন'
  },
  'nav.toggle_theme': {
    en: 'Toggle Light / Dark mode',
    hi: 'लाइट / डार्क मोड बदलें',
    bn: 'লাইট / ডার্ক মোড পরিবর্তন করুন'
  },
  'nav.switch_to_light': {
    en: 'Switch to Light Mode',
    hi: 'लाइट मोड में बदलें',
    bn: 'লাইট মোডে যান'
  },
  'nav.switch_to_dark': {
    en: 'Switch to Dark Mode',
    hi: 'डार्क मोड में बदलें',
    bn: 'ডার্ক মোডে যান'
  },
  'nav.toggle_menu': {
    en: 'Toggle Navigation Menu',
    hi: 'नेविगेशन मेनू खोलें/बंद करें',
    bn: 'নেভিগেশন মেনু খুলুন/বন্ধ করুন'
  },

  // Email Verification Banner
  'email.verify_banner': {
    en: 'Please verify your email ({email}): Check your inbox for the official verification link. Unverified accounts may miss deadline notices.',
    hi: 'कृपया अपना ईमेल ({email}) सत्यापित करें: आधिकारिक सत्यापन लिंक के लिए अपना इनबॉक्स देखें। असत्यापित खातों को अंतिम तिथि की सूचनाएं नहीं मिल पाएंगी।',
    bn: 'অনুগ্রহ করে আপনার ইমেল ({email}) যাচাই করুন: অফিসিয়াল যাচাইকরণ লিঙ্কের জন্য ইনবক্স দেখুন। অযাচাইকৃত অ্যাকাউন্টে শেষ তারিখের বিজ্ঞপ্তি নাও পৌঁছাতে পারে।'
  },
  'email.sent': { en: 'Email Sent!', hi: 'ईमेल भेजा गया!', bn: 'ইমেল পাঠানো হয়েছে!' },
  'email.sending': { en: 'Sending...', hi: 'भेजा जा रहा है...', bn: 'পাঠানো হচ্ছে...' },
  'email.resend': { en: 'Resend Verification Email', hi: 'सत्यापन ईमेल पुनः भेजें', bn: 'যাচাইকরণ ইমেল আবার পাঠান' },
  'email.refresh': { en: 'Refresh', hi: 'रिफ्रेश करें', bn: 'রিফ্রেশ' },
  'email.dismiss': { en: 'Dismiss banner', hi: 'बैनर बंद करें', bn: 'ব্যানার বন্ধ করুন' },

  // Common Buttons
  'btn.search': { en: 'Search', hi: 'खोजें', bn: 'খুঁজুন' },
  'btn.filter': { en: 'Filter', hi: 'फिल्टर', bn: 'ফিল্টার' },
  'btn.filters': { en: 'Filters', hi: 'फिल्टर', bn: 'ফিল্টার' },
  'btn.reset': { en: 'Reset', hi: 'रीसेट', bn: 'রিসেট' },
  'btn.reset_all': { en: 'Reset All Filters', hi: 'सभी फिल्टर रीसेट करें', bn: 'সব ফিল্টার রিসেট করুন' },
  'btn.clear_all': { en: 'Clear all', hi: 'सभी हटाएं', bn: 'সব মুছুন' },
  'btn.back': { en: 'Back', hi: 'वापस', bn: 'পিছনে' },
  'btn.next': { en: 'Next', hi: 'आगे बढ़ें', bn: 'পরবর্তী' },
  'btn.save': { en: 'Save', hi: 'सुरक्षित करें', bn: 'সংরক্ষণ করুন' },
  'btn.save_notes': { en: 'Save Notes', hi: 'नोट्स सेव करें', bn: 'নোট সংরক্ষণ করুন' },
  'btn.cancel': { en: 'Cancel', hi: 'रद्द करें', bn: 'বাতিল করুন' },
  'btn.confirm': { en: 'Confirm', hi: 'पुष्टि करें', bn: 'নিশ্চিত করুন' },
  'btn.edit': { en: 'Edit', hi: 'संपादित करें', bn: 'সম্পাদনা' },
  'btn.saving': { en: 'Saving...', hi: 'सुरक्षित हो रहा है...', bn: 'সংরক্ষণ হচ্ছে...' },
  'btn.apply_now': { en: 'Apply now', hi: 'अभी आवेदन करें', bn: 'এখনই আবেদন করুন' },
  'btn.apply_official': { en: 'Apply on Official Site', hi: 'आधिकारिक पोर्टल पर आवेदन करें', bn: 'অফিসিয়াল পোর্টালে আবেদন করুন' },
  'btn.apply_official_portal': { en: 'Apply on Official Portal', hi: 'आधिकारिक पोर्टल पर आवेदन करें', bn: 'অফিসিয়াল পোর্টালে আবেদন করুন' },
  'btn.view_details': { en: 'View Details & Dossier', hi: 'विवरण व शर्तें देखें', bn: 'বিস্তারিত ও নথি দেখুন' },
  'btn.details': { en: 'Details', hi: 'विवरण', bn: 'বিস্তারিত' },
  'btn.download_pdf': { en: 'Download Kit (PDF)', hi: 'आवेदन किट डाउनलोड करें (PDF)', bn: 'আবেদন কিট ডাউনলোড করুন (PDF)' },
  'btn.download_app_pdf': { en: 'Download Application Kit (PDF)', hi: 'आवेदन किट डाउनलोड करें (PDF)', bn: 'আবেদন কিট ডাউনলোড করুন (PDF)' },
  'btn.preparing_pdf': { en: 'Preparing Dossier...', hi: 'डोजियर तैयार हो रहा है...', bn: 'ডসিয়ার তৈরি হচ্ছে...' },
  'btn.edit_profile': { en: 'Edit Profile', hi: 'प्रोफाइल संपादित करें', bn: 'প্রোফাইল সম্পাদনা করুন' },
  'btn.share': { en: 'Share', hi: 'साझा करें', bn: 'শেয়ার করুন' },
  'btn.copied_link': { en: 'Link Copied!', hi: 'लिंक कॉपी हो गया!', bn: 'লিঙ্ক কপি হয়েছে!' },
  'btn.copy': { en: 'Copy', hi: 'कॉपी करें', bn: 'কপি' },
  'btn.copied': { en: 'Copied!', hi: 'कॉपी हुआ!', bn: 'কপি হয়েছে!' },
  'btn.view_all': { en: 'View All', hi: 'सभी देखें', bn: 'সব দেখুন' },

  // Home Page (Yogya Bilingual/Trilingual Spec)
  'home.pill_badge': {
    en: '103+ VERIFIED SCHEMES',
    hi: '103+ सत्यापित योजनाएं',
    bn: '103+ যাচাইকৃত প্রকল্প'
  },
  'home.hero_title_lead': {
    en: 'Find every scholarship',
    hi: 'हर वह छात्रवृत्ति खोजें',
    bn: 'আপনার প্রাপ্য প্রতিটি বৃত্তি'
  },
  'home.hero_title_accent': {
    en: 'you deserve.',
    hi: 'जिसके आप हकदार हैं।',
    bn: 'খুঁজে নিন।'
  },
  'home.hero_title': {
    en: 'Find every scholarship you deserve.',
    hi: 'हर वह छात्रवृत्ति खोजें जिसके आप हकदार हैं।',
    bn: 'আপনার প্রাপ্য প্রতিটি বৃত্তি খুঁজে নিন।'
  },
  'home.hero_sub': {
    en: 'Yogya checks your marks, family income, state and category against official schemes and shows exactly which ones you can apply for.',
    hi: 'Yogya आपके अंकों, पारिवारिक आय, राज्य और श्रेणी का आधिकारिक योजनाओं से मिलान कर दिखाता है कि आप किन योजनाओं के लिए आवेदन कर सकते हैं।',
    bn: 'Yogya আপনার নম্বর, পারিবারিক আয়, রাজ্য ও শ্রেণি অফিসিয়াল প্রকল্পের সঙ্গে মিলিয়ে ঠিক কোনগুলিতে আবেদন করতে পারবেন তা দেখায়।'
  },
  'home.search_placeholder': {
    en: 'Search by name, provider or ID',
    hi: 'नाम, प्रदाता या ID से खोजें',
    bn: 'নাম, প্রদানকারী বা ID দিয়ে খুঁজুন'
  },
  'home.filter_level_label': { en: 'Level', hi: 'स्तर', bn: 'স্তর' },
  'home.filter_level_all': { en: 'All levels', hi: 'सभी स्तर', bn: 'সব স্তর' },
  'home.level_school': { en: 'School', hi: 'स्कूल', bn: 'স্কুল' },
  'home.level_ug': { en: 'UG', hi: 'UG (स्नातक)', bn: 'UG (স্নাতক)' },
  'home.level_pg': { en: 'PG', hi: 'PG (स्नातकोत्तर)', bn: 'PG (স্নাতকোত্তর)' },
  'home.level_diploma': { en: 'Diploma', hi: 'डिप्लोमा', bn: 'ডিপ্লোমা' },
  'home.level_research': { en: 'Research', hi: 'शोध', bn: 'গবেষণা' },
  'home.filter_type_label': { en: 'Type', hi: 'प्रकार', bn: 'ধরন' },
  'home.filter_type_all': { en: 'All types', hi: 'सभी प्रकार', bn: 'সব ধরন' },
  'home.type_central': { en: 'Central', hi: 'केंद्रीय', bn: 'কেন্দ্রীয়' },
  'home.type_state': { en: 'State', hi: 'राज्य', bn: 'রাজ্য' },
  'home.type_private': { en: 'Private', hi: 'निजी', bn: 'বেসরকারি' },

  // Trust Row
  'home.trust_schemes': { en: '103+ schemes', hi: '103+ योजनाएं', bn: '103+ প্রকল্প' },
  'home.trust_free': { en: 'Free for students', hi: 'छात्रों के लिए मुफ़्त', bn: 'শিক্ষার্থীদের জন্য বিনামূল্যে' },
  'home.trust_official': { en: 'Official links only', hi: 'केवल आधिकारिक लिंक', bn: 'শুধুমাত্র অফিসিয়াল লিঙ্ক' },
  'home.trust_private': { en: 'Your data stays private', hi: 'आपका डेटा सुरक्षित रहता है', bn: 'আপনার তথ্য গোপন থাকে' },

  // Matched for You Grid
  'home.matched_title': { en: 'Matched for you', hi: 'आपके लिए उपयुक्त योजनाएं', bn: 'আপনার জন্য বাছাইকৃত প্রকল্প' },
  'home.matched_sub': {
    en: 'Verified Central, State and Private scholarships open for Indian students right now.',
    hi: 'भारतीय छात्रों के लिए अभी खुली सत्यापित केंद्रीय, राज्य और निजी छात्रवृत्तियां।',
    bn: 'ভারতীয় শিক্ষার্থীদের জন্য এখনই খোলা যাচাইকৃত কেন্দ্রীয়, রাজ্য ও বেসরকারি বৃত্তি।'
  },
  'home.card_deadline': { en: 'Deadline', hi: 'अंतिम तिथि', bn: 'শেষ তারিখ' },
  'home.browse_all': {
    en: 'Browse all {count} schemes',
    hi: 'सभी {count} योजनाएं देखें',
    bn: 'সব {count}টি প্রকল্প দেখুন'
  },

  // 3 Eligibility Groups
  'home.groups_title': {
    en: 'Three clear eligibility groups',
    hi: 'पात्रता के तीन स्पष्ट वर्ग',
    bn: 'যোগ্যতার তিনটি স্পষ্ট বিভাগ'
  },
  'home.groups_sub': {
    en: 'Every scheme is grouped transparently using your marks, family income, domicile and category.',
    hi: 'आपके अंकों, पारिवारिक आय, निवास और श्रेणी के आधार पर प्रत्येक योजना को पारदर्शी रूप से वर्गीकृत किया जाता है।',
    bn: 'আপনার নম্বর, পারিবারিক আয়, বসবাসের রাজ্য ও শ্রেণির ভিত্তিতে প্রতিটি প্রকল্প স্বচ্ছভাবে ভাগ করা হয়।'
  },
  'home.groups_preview_note': {
    en: 'Sample breakdown across 103 schemes. Sign up to calculate yours.',
    hi: '103 योजनाओं का उदाहरण विवरण। अपना सटीक मिलान देखने के लिए साइन अप करें।',
    bn: '103টি প্রকল্পের নমুনা হিসাব। আপনার সঠিক মিল দেখতে সাইন আপ করুন।'
  },
  'home.groups_live_note': {
    en: 'Calculated live from your student profile across {total} schemes.',
    hi: 'आपकी छात्र प्रोफाइल के आधार पर {total} योजनाओं से लाइव गणना।',
    bn: 'আপনার শিক্ষার্থী প্রোফাইল অনুযায়ী {total}টি প্রকল্প থেকে সরাসরি হিসাব।'
  },
  'home.group_eligible_title': { en: 'You are eligible', hi: 'आप पात्र हैं', bn: 'আপনি যোগ্য' },
  'home.group_eligible_desc': {
    en: 'You meet all published criteria including marks, income limit, state and category.',
    hi: 'आप अंकों, आय सीमा, राज्य और श्रेणी सहित सभी प्रकाशित शर्तें पूरी करते हैं।',
    bn: 'আপনি নম্বর, আয়ের সীমা, রাজ্য ও শ্রেণি সহ সমস্ত প্রকাশিত শর্ত পূরণ করেন।'
  },
  'home.group_almost_title': {
    en: 'Almost eligible: 1 criterion missing',
    hi: 'लगभग पात्र: 1 शर्त शेष',
    bn: 'প্রায় যোগ্য: 1টি শর্ত বাকি'
  },
  'home.group_almost_desc': {
    en: 'You match most rules but need to verify one condition, document or optional check.',
    hi: 'आप अधिकांश नियम पूरे करते हैं, बस एक शर्त या दस्तावेज़ की पुष्टि आवश्यक है।',
    bn: 'আপনি বেশিরভাগ শর্ত পূরণ করেছেন, কেবল একটি শর্ত বা নথি যাচাই প্রয়োজন।'
  },
  'home.group_not_title': { en: 'Not eligible', hi: 'पात्र नहीं हैं', bn: 'যোগ্য নন' },
  'home.group_not_desc': {
    en: 'Clear mismatch on domicile, education level or income cap so you never waste time applying.',
    hi: 'निवास, शिक्षा स्तर या आय सीमा का स्पष्ट अंतर—ताकि आपका समय व्यर्थ न हो।',
    bn: 'রাজ্য, শিক্ষাস্তর বা আয়ের সীমায় স্পষ্ট অমিল—যাতে আবেদন করে সময় নষ্ট না হয়।'
  },
  'home.schemes_unit': { en: 'schemes', hi: 'योजनाएं', bn: 'টি প্রকল্প' },

  // Application Status Tracker Examples
  'home.tracker_title': {
    en: 'Clear status tracking for every application',
    hi: 'हर आवेदन की स्पष्ट स्थिति ट्रैकिंग',
    bn: 'প্রতিটি আবেদনের স্পষ্ট অবস্থান ট্র্যাকিং'
  },
  'home.tracker_sub': {
    en: 'Know instantly when a scheme is approved, needs a missing document fixed, or closes soon.',
    hi: 'तुरंत जानें कि कब कोई आवेदन स्वीकृत हुआ, किस दस्तावेज़ को सुधारना है, या अंतिम तिथि कब करीब है।',
    bn: 'তাৎক্ষণিকভাবে জানুন কখন আবেদন অনুমোদিত হয়েছে, কোন নথি ঠিক করতে হবে বা শেষ তারিখ কাছে এসেছে।'
  },
  'home.tracker_ref_label': { en: 'Reference', hi: 'संदर्भ संख्या', bn: 'রেফারেন্স নম্বর' },
  'home.tracker_award_label': { en: 'Annual grant', hi: 'वार्षिक राशि', bn: 'বার্ষিক অনুদান' },
  'home.tracker_next_label': { en: 'Next step', hi: 'अगला कदम', bn: 'পরবর্তী ধাপ' },
  'home.tracker_approved_next': {
    en: 'Bank verification queued via PFMS direct benefit transfer.',
    hi: 'PFMS डायरेक्ट बेनिफिट ट्रांसफर के माध्यम से बैंक सत्यापन कतारबद्ध।',
    bn: 'PFMS ডাইরেক্ট বেনিফিট ট্রান্সফারের মাধ্যমে ব্যাংক যাচাই অপেক্ষমাণ।'
  },
  'home.tracker_rejected_heading': {
    en: 'Application not successful',
    hi: 'आवेदन सफल नहीं हुआ',
    bn: 'আবেদন সফল হয়নি'
  },
  'home.tracker_rejected_reason': {
    en: 'Income certificate missing',
    hi: 'आय प्रमाण पत्र अनुपलब्ध है',
    bn: 'আয়ের শংসাপত্র অনুপস্থিত'
  },
  'home.tracker_rejected_note': {
    en: 'Upload a valid SDO-signed annual family income certificate and resubmit on the official portal.',
    hi: 'SDO द्वारा हस्ताक्षरित वैध वार्षिक आय प्रमाण पत्र तैयार करें और आधिकारिक पोर्टल पर पुनः जमा करें।',
    bn: 'SDO-স্বাক্ষরিত বৈধ বার্ষিক পারিবারিক আয়ের শংসাপত্র প্রস্তুত করে অফিসিয়াল পোর্টালে পুনরায় জমা দিন।'
  },
  'home.tracker_fix_reapply': {
    en: 'Fix and reapply',
    hi: 'सुधारें और पुनः आवेदन करें',
    bn: 'সংশোধন করে আবার আবেদন করুন'
  },
  'home.tracker_warning_title': {
    en: 'Closing in 3 days',
    hi: '3 दिनों में बंद हो रहा है',
    bn: '3 দিনের মধ্যে বন্ধ হচ্ছে'
  },
  'home.tracker_warning_body': {
    en: 'Adobe India Women-in-Technology (WIT) Scholarship closes on 25 Nov 2026. Keep your marksheet and Bonafide letter ready before submitting.',
    hi: 'Adobe India Women-in-Technology (WIT) Scholarship 25 नवम्बर 2026 को बंद होगी। सबमिट करने से पहले अपनी अंकतालिका और बोनाफाइड पत्र तैयार रखें।',
    bn: 'Adobe India Women-in-Technology (WIT) Scholarship 25 নভেম্বর 2026 তারিখে বন্ধ হবে। জমা দেওয়ার আগে মার্কশিট ও বোনাফাইড পত্র প্রস্তুত রাখুন।'
  },
  'home.tracker_warning_cta': {
    en: 'Prepare checklist',
    hi: 'दस्तावेज़ सूची देखें',
    bn: 'নথির তালিকা দেখুন'
  },

  // FAQ (3 items)
  'home.get_started': { en: 'Get Started Free', hi: 'मुफ़्त शुरू करें', bn: 'বিনামূল্যে শুরু করুন' },
  'home.go_dashboard': { en: 'Go to My Dashboard', hi: 'मेरे डैशबोर्ड पर जाएं', bn: 'আমার ড্যাশবোর্ডে যান' },
  'home.faq_title': { en: 'Frequently Asked Questions', hi: 'अक्सर पूछे जाने वाले प्रश्न', bn: 'সচরাচর জিজ্ঞাসিত প্রশ্নাবলি' },
  'home.faq_sub': { en: 'Straight answers for students and parents.', hi: 'छात्रों और अभिभावकों के लिए सीधे और स्पष्ट उत्तर।', bn: 'শিক্ষার্থী ও অভিভাবকদের জন্য স্পষ্ট উত্তর।' },
  'home.faq1_q': { en: 'What is Yogya?', hi: 'Yogya क्या है?', bn: 'Yogya কী?' },
  'home.faq1_a': {
    en: 'Yogya is an independent scholarship discovery and eligibility-matching platform for students in India. It checks your marks, family income, state and category against 103+ verified Central, State and Private schemes.',
    hi: 'Yogya भारत में छात्रों के लिए एक स्वतंत्र छात्रवृत्ति खोज और पात्रता मिलान मंच है। यह 103+ सत्यापित केंद्रीय, राज्य और निजी योजनाओं के मुकाबले आपके अंकों, पारिवारिक आय, राज्य और श्रेणी की जांच करता है।',
    bn: 'Yogya ভারতের শিক্ষার্থীদের জন্য একটি স্বাধীন বৃত্তি অনুসন্ধান ও যোগ্যতা যাচাই প্ল্যাটফর্ম। এটি 103+ যাচাইকৃত কেন্দ্রীয়, রাজ্য ও বেসরকারি প্রকল্পের সঙ্গে আপনার নম্বর, পারিবারিক আয়, রাজ্য ও শ্রেণি মিলিয়ে দেখে।'
  },
  'home.faq2_q': { en: 'Is my data secure?', hi: 'क्या मेरा डेटा सुरक्षित है?', bn: 'আমার তথ্য কি সুরक्षित?' },
  'home.faq2_a': {
    en: 'Yes. Your academic and family income profile is protected in accordance with India\'s DPDP Act standards and is never sold or shared with third-party marketers.',
    hi: 'हाँ। आपकी शैक्षणिक और पारिवारिक आय प्रोफाइल भारत के DPDP अधिनियम मानकों के अनुरूप सुरक्षित रहती है और इसे कभी भी तीसरे पक्ष को बेचा या साझा नहीं किया जाता।',
    bn: 'হ্যাঁ। আপনার শিক্ষাগত ও পারিবারিক আয়ের প্রোফাইল ভারতের DPDP আইন অনুযায়ী সুরক্ষিত থাকে এবং কখনোই তৃতীয় পক্ষের কাছে বিক্রি বা ভাগ করা হয় না।'
  },
  'home.faq3_q': { en: 'Does Yogya charge any application fee?', hi: 'क्या Yogya कोई आवेदन शुल्क लेता है?', bn: 'Yogya কি কোনো আবেদন ফি নেয়?' },
  'home.faq3_a': {
    en: 'No, never. Yogya is 100% free for students and never asks for payment or agents. After checking eligibility, you always apply directly on the official government or trust portal.',
    hi: 'नहीं, कभी नहीं। Yogya छात्रों के लिए 100% मुफ़्त है और कभी भी किसी शुल्क या एजेंट की मांग नहीं करता। पात्रता जांचने के बाद आप हमेशा सीधे आधिकारिक सरकारी या ट्रस्ट पोर्टल पर आवेदन करते हैं।',
    bn: 'না, কখনোই নয়। Yogya শিক্ষার্থীদের জন্য 100% বিনামূল্যে এবং কখনোই কোনো টাকা বা দালালের সাহায্য চায় না। যোগ্যতা যাচাইয়ের পর আপনি সর্বদা সরাসরি অফিসিয়াল সরকারি বা ট্রাস্ট পোর্টালে আবেদন করবেন।'
  },

  // Disclaimers & Privacy Notices
  'disclaimer.notice_prefix': { en: 'Notice:', hi: 'सूचना:', bn: 'বিজ্ঞপ্তি:' },
  'disclaimer.official_prefix': { en: 'Official Disclaimer:', hi: 'आधिकारिक अस्वीकरण:', bn: 'অফিসিয়াল দাবিত্যাগ:' },
  'disclaimer.mandatory': {
    en: 'Yogya is an independent guide. Eligibility is decided by the scholarship provider. Always apply on the official portal.',
    hi: 'Yogya एक स्वतंत्र मार्गदर्शक है। अंतिम पात्रता का निर्णय छात्रवृत्ति प्रदाता द्वारा किया जाता है। हमेशा आधिकारिक पोर्टल पर आवेदन करें।',
    bn: 'Yogya একটি স্বাধীন নির্দেশিকা। যোগ্যতা নির্ধারণ করে বৃত্তি প্রদানকারী সংস্থা। সর্বদা অফিসিয়াল পোর্টালে আবেদন করুন।'
  },
  'privacy.device_only': {
    en: 'Your details stay on this device only. Nothing is uploaded or sent anywhere.',
    hi: 'आपके दस्तावेज़ प्रीव्यू केवल इसी डिवाइस पर रहते हैं। कोई भी फ़ाइल कहीं अपलोड नहीं की जाती।',
    bn: 'আপনার নথির প্রিভিউ শুধুমাত্র এই ডিভাইসেই থাকে। কোথাও কোনো ফাইল আপলোড করা হয় না।'
  },

  // Auth Pages (Login, SignUp, Forgot Password)
  'auth.login_title': { en: 'Welcome back, student', hi: 'पुनः स्वागत है, छात्र', bn: 'স্বাগতম, শিক্ষার্থী' },
  'auth.login_sub': {
    en: 'Sign in to check your eligibility across 103+ verified schemes.',
    hi: '103+ सत्यापित योजनाओं में अपनी पात्रता जांचने के लिए साइन इन करें।',
    bn: '103+ যাচাইকৃত প্রকল্পে আপনার যোগ্যতা দেখতে সাইন ইন করুন।'
  },
  'auth.continue_google': { en: 'Continue with Google', hi: 'Google से जारी रखें', bn: 'Google দিয়ে চালিয়ে যান' },
  'auth.connecting_google': { en: 'Connecting to Google...', hi: 'Google से जुड़ रहा है...', bn: 'Google-এর সাথে সংযুক্ত হচ্ছে...' },
  'auth.connecting': { en: 'Connecting...', hi: 'जुड़ रहा है...', bn: 'সংযুক্ত হচ্ছে...' },
  'auth.or_with_email': { en: 'Or with email', hi: 'या ईमेल द्वारा', bn: 'অথবা ইমেলের মাধ্যমে' },
  'auth.or_full_details': { en: 'Or with full student details', hi: 'या पूरे छात्र विवरण के साथ', bn: 'অথবা সম্পূর্ণ শিক্ষার্থী তথ্য দিয়ে' },
  'auth.email_label': { en: 'Email address', hi: 'ईमेल पता', bn: 'ইমেল ঠিকানা' },
  'auth.email_verify_label': {
    en: 'Email Address (verification link will be sent) *',
    hi: 'ईमेल पता (सत्यापन लिंक भेजा जाएगा) *',
    bn: 'ইমেল ঠিকানা (যাচাইকরণ লিঙ্ক পাঠানো হবে) *'
  },
  'auth.password_label': { en: 'Password', hi: 'पासवर्ड', bn: 'পাসওয়ার্ড' },
  'auth.password_rules_label': {
    en: 'Password (min 8 chars, with letter & number) *',
    hi: 'पासवर्ड (न्यूनतम 8 अक्षर, अक्षर और अंक सहित) *',
    bn: 'পাসওয়ার্ড (কমপক্ষে 8 অক্ষর, অক্ষর ও সংখ্যা সহ) *'
  },
  'auth.confirm_password_label': { en: 'Confirm Password *', hi: 'पासवर्ड की पुष्टि करें *', bn: 'পাসওয়ার্ড নিশ্চিত করুন *' },
  'auth.forgot_password': { en: 'Forgot password?', hi: 'पासवर्ड भूल गए?', bn: 'পাসওয়ার্ড ভুলে গেছেন?' },
  'auth.signing_in': { en: 'Signing In...', hi: 'साइन इन हो रहा है...', bn: 'সাইন ইন হচ্ছে...' },
  'auth.sign_in_btn': { en: 'Sign In to Yogya', hi: 'Yogya में साइन इन करें', bn: 'Yogya-তে সাইন ইন করুন' },
  'auth.new_to_yogya': { en: 'New to Yogya?', hi: 'Yogya पर नए हैं?', bn: 'Yogya-তে নতুন?' },
  'auth.create_account_link': {
    en: 'Create an account in 30 seconds →',
    hi: '30 सेकंड में खाता बनाएं →',
    bn: '30 সেকেন্ডে অ্যাকাউন্ট তৈরি করুন →'
  },
  'auth.signup_title': { en: 'Create your student account', hi: 'अपना छात्र खाता बनाएं', bn: 'আপনার শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন' },
  'auth.signup_sub': {
    en: 'Sign up to discover scholarships you deserve. All fields are verified against official portals.',
    hi: 'अपनी हक़दार छात्रवृत्तियां खोजने के लिए साइन अप करें। सभी विवरण आधिकारिक पोर्टलों के अनुसार जांचे जाते हैं।',
    bn: 'আপনার প্রাপ্য বৃত্তি খুঁজে পেতে সাইন আপ করুন। সমস্ত তথ্য অফিসিয়াল পোর্টালের নিয়ম অনুযায়ী যাচাই করা হয়।'
  },
  'auth.signup_google': { en: 'Sign up with Google', hi: 'Google से साइन अप करें', bn: 'Google দিয়ে সাইন আপ করুন' },
  'auth.creating_account': {
    en: 'Creating Verified Student Account...',
    hi: 'सत्यापित छात्र खाता बनाया जा रहा है...',
    bn: 'যাচাইকৃত শিক্ষার্থী অ্যাকাউন্ট তৈরি হচ্ছে...'
  },
  'auth.create_account_btn': {
    en: 'Create Account & Start Verification',
    hi: 'खाता बनाएं और सत्यापन शुरू करें',
    bn: 'অ্যাকাউন্ট তৈরি করুন ও যাচাই শুরু করুন'
  },
  'auth.already_account': { en: 'Already have an account?', hi: 'पहले से खाता है?', bn: 'ইতিমধ্যেই অ্যাকাউন্ট আছে?' },
  'auth.sign_in_link': { en: 'Sign in', hi: 'साइन इन करें', bn: 'সাইন ইন করুন' },
  'auth.consent_agree': {
    en: 'I agree to the',
    hi: 'मैं सहमत हूँ:',
    bn: 'আমি সম্মত:'
  },
  'auth.consent_and': { en: 'and', hi: 'और', bn: 'এবং' },
  'auth.consent_dpdp': {
    en: 'under the Digital Personal Data Protection (DPDP) Act 2023 of India for scholarship matching.',
    hi: 'भारत के डिजिटल व्यक्तिगत डेटा संरक्षण (DPDP) अधिनियम 2023 के अंतर्गत छात्रवृत्ति मिलान हेतु।',
    bn: 'ভারতের ডিজিটাল পার্সোনাল ডেটা প্রোটেকশন (DPDP) আইন 2023 অনুযায়ী বৃত্তি মেলানোর জন্য।'
  },
  'auth.signin_notice': { en: 'Sign In Notice', hi: 'साइन इन सूचना', bn: 'সাইন ইন বিজ্ঞপ্তি' },
  'auth.reg_notice': { en: 'Registration Notice', hi: 'पंजीकरण सूचना', bn: 'নিবন্ধন বিজ্ঞপ্তি' },
  'auth.domain_needed': { en: 'Firebase Domain Authorization Needed', hi: 'Firebase डोमेन अनुमति आवश्यक है', bn: 'Firebase ডোমেইন অনুমোদন প্রয়োজন' },
  'auth.domain_help': {
    en: 'Google OAuth requires you to add your preview domains to your Firebase Project Authorized Domains list:',
    hi: 'Google OAuth के लिए आपको अपने प्रीव्यू डोमेन को Firebase प्रोजेक्ट की Authorized Domains सूची में जोड़ना होगा:',
    bn: 'Google OAuth-এর জন্য আপনার প্রিভিউ ডোমেইনগুলো Firebase প্রজেক্টের Authorized Domains তালিকায় যোগ করতে হবে:'
  },
  'auth.open_firebase_console': {
    en: '1. Open Firebase Console → Authorized domains',
    hi: '1. Firebase Console → Authorized domains खोलें',
    bn: '1. Firebase Console → Authorized domains খুলুন'
  },
  'auth.quickest_way': { en: 'Quickest Way (No setup needed):', hi: 'सबसे तेज़ तरीका (कोई सेटअप नहीं):', bn: 'সবচেয়ে দ্রুত উপায় (কোনো সেটআপ ছাড়াই):' },
  'auth.email_pw_works': {
    en: 'Email & Password login works right now! Simply type your email and password below to sign in or create an account.',
    hi: 'ईमेल और पासवर्ड लॉगिन अभी काम करता है! साइन इन या नया खाता बनाने के लिए नीचे अपना ईमेल और पासवर्ड दर्ज करें।',
    bn: 'ইমেল ও পাসওয়ার্ড লগইন এখনই কাজ করছে! সাইন ইন বা অ্যাকাউন্ট তৈরি করতে নিচে আপনার ইমেল ও পাসওয়ার্ড দিন।'
  },

  // Forgot Password
  'forgot.title': { en: 'Reset your password', hi: 'अपना पासवर्ड रीसेट करें', bn: 'আপনার পাসওয়ার্ড রিসেট করুন' },
  'forgot.sub': {
    en: 'Enter your registered email and Firebase will send you a secure reset link.',
    hi: 'अपना पंजीकृत ईमेल दर्ज करें और Firebase आपको एक सुरक्षित रीसेट लिंक भेजेगा।',
    bn: 'আপনার নিবন্ধিত ইমেল দিন এবং Firebase আপনাকে একটি নিরাপদ রিসেট লিঙ্ক পাঠাবে।'
  },
  'forgot.email_label': { en: 'Registered Email Address', hi: 'पंजीकृत ईमेल पता', bn: 'নিবন্ধিত ইমেল ঠিকানা' },
  'forgot.sending': { en: 'Sending Reset Email...', hi: 'रीसेट ईमेल भेजा जा रहा है...', bn: 'রিসেট ইমেল পাঠানো হচ্ছে...' },
  'forgot.send_btn': { en: 'Send Password Reset Email', hi: 'पासवर्ड रीसेट ईमेल भेजें', bn: 'পাসওয়ার্ড রিসেট ইমেল পাঠান' },
  'forgot.sent_title': { en: 'Password reset link sent!', hi: 'पासवर्ड रीसेट लिंक भेज दिया गया!', bn: 'পাসওয়ার্ড রিসেট লিঙ্ক পাঠানো হয়েছে!' },
  'forgot.sent_desc': {
    en: 'We have sent an official password reset email to {email}. Please check your inbox and follow the link to update your password.',
    hi: 'हमने {email} पर आधिकारिक पासवर्ड रीसेट ईमेल भेज दिया है। कृपया अपना इनबॉक्स देखें और पासवर्ड बदलने के लिए लिंक खोलें।',
    bn: 'আমরা {email}-এ অফিসিয়াল পাসওয়ার্ড রিসেট ইমেল পাঠিয়েছি। অনুগ্রহ করে ইনবক্স দেখুন এবং পাসওয়ার্ড আপডেট করতে লিঙ্কটি অনুসরণ করুন।'
  },
  'forgot.return_login': { en: 'Return to Log In →', hi: 'लॉग इन पर वापस जाएं →', bn: 'লগ ইনে ফিরে যান →' },
  'forgot.back_login': { en: 'Back to Login', hi: 'लॉग इन पर वापस', bn: 'লগ ইনে ফিরুন' },

  // Form Validation & Auth Errors
  'val.email_required': { en: 'Please enter your email address.', hi: 'कृपया अपना ईमेल पता दर्ज करें।', bn: 'অনুগ্রহ করে আপনার ইমেল ঠিকানা লিখুন।' },
  'val.email_invalid': { en: 'Please enter a valid email address.', hi: 'कृपया एक मान्य ईमेल पता दर्ज करें।', bn: 'অনুগ্রহ করে একটি বৈধ ইমেল ঠিকানা লিখুন।' },
  'val.password_required': { en: 'Please enter your password.', hi: 'कृपया अपना पासवर्ड दर्ज करें।', bn: 'অনুগ্রহ করে আপনার পাসওয়ার্ড লিখুন।' },
  'val.name_invalid': {
    en: 'Full name must contain at least 3 letters (letters, dots, and spaces only).',
    hi: 'पूरा नाम कम से कम 3 अक्षरों का होना चाहिए (केवल अक्षर, बिंदु और स्पेस)।',
    bn: 'পুরো নামে কমপক্ষে 3টি অক্ষর থাকতে হবে (শুধুমাত্র অক্ষর, ডট ও স্পেস)।'
  },
  'val.father_invalid': {
    en: "Father's name must contain at least 3 letters (letters, dots, and spaces only).",
    hi: 'पिता का नाम कम से कम 3 अक्षरों का होना चाहिए (केवल अक्षर, बिंदु और स्पेस)।',
    bn: 'বাবার নামে কমপক্ষে 3টি অক্ষর থাকতে হবে (শুধুমাত্র অক্ষর, ডট ও স্পেস)।'
  },
  'val.phone_required': { en: 'Mobile number is required.', hi: 'मोबाइल नंबर आवश्यक है।', bn: 'মোবাইল নম্বর আবশ্যক।' },
  'val.phone_format': {
    en: 'Must be a 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    hi: '6, 7, 8, या 9 से शुरू होने वाला 10 अंकों का भारतीय मोबाइल नंबर होना चाहिए।',
    bn: '6, 7, 8 বা 9 দিয়ে শুরু হওয়া 10 অঙ্কের ভারতীয় মোবাইল নম্বর হতে হবে।'
  },
  'val.phone_repeated': {
    en: 'Invalid mobile number with repeated digits.',
    hi: 'एक ही अंक बार-बार दोहराने वाला मोबाइल नंबर अमान्य है।',
    bn: 'একই অঙ্ক বারবার থাকা মোবাইল নম্বর বৈধ নয়।'
  },
  'val.phone_sequential': {
    en: 'Sequential numbers are not permitted.',
    hi: 'क्रमिक संख्याओं वाले मोबाइल नंबर मान्य नहीं हैं।',
    bn: 'ধারাবাহিক সংখ্যার মোবাইল নম্বর অনুমোদিত নয়।'
  },
  'val.dob_required': { en: 'Date of birth is required.', hi: 'जन्मतिथि आवश्यक है।', bn: 'জন্মতারিখ আবশ্যক।' },
  'val.dob_future': { en: 'Date of birth cannot be in the future.', hi: 'जन्मतिथि भविष्य की नहीं हो सकती।', bn: 'জন্মতারিখ ভবিষ্যতের হতে পারে না।' },
  'val.dob_min_age': {
    en: 'Student must be at least 14 years old to register.',
    hi: 'पंजीकरण के लिए छात्र की आयु कम से कम 14 वर्ष होनी चाहिए।',
    bn: 'নিবন্ধনের জন্য শিক্ষার্থীর বয়স কমপক্ষে 14 বছর হতে হবে।'
  },
  'val.dob_max_age': {
    en: 'Maximum age for scholarship eligibility portal is 40.',
    hi: 'छात्रवृत्ति पोर्टल के लिए अधिकतम आयु सीमा 40 वर्ष है।',
    bn: 'বৃত্তি পোর্টালের জন্য সর্বোচ্চ বয়সসীমা 40 বছর।'
  },
  'val.password_weak': {
    en: 'Password must be at least 8 characters long and contain both a letter and a number.',
    hi: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए और इसमें कम से कम एक अक्षर व एक अंक होना चाहिए।',
    bn: 'পাসওয়ার্ড কমপক্ষে 8 অক্ষরের হতে হবে এবং অন্তত একটি অক্ষর ও একটি সংখ্যা থাকতে হবে।'
  },
  'val.password_mismatch': { en: 'Passwords do not match.', hi: 'दोनों पासवर्ड मेल नहीं खा रहे हैं।', bn: 'পাসওয়ার্ড দুটি মিলছে না।' },
  'err.login_failed': { en: 'Failed to sign in. Please verify your credentials.', hi: 'साइन इन विफल। कृपया अपना ईमेल और पासवर्ड जांचें।', bn: 'সাইন ইন ব্যর্থ হয়েছে। অনুগ্রহ করে তথ্য যাচাই করুন।' },
  'err.signup_failed': { en: 'Failed to create account. Please try again.', hi: 'खाता बनाने में समस्या आई। कृपया पुनः प्रयास करें।', bn: 'অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।' },
  'err.google_failed': { en: 'Google sign-in failed. Please try again.', hi: 'Google साइन इन विफल। कृपया पुनः प्रयास करें।', bn: 'Google সাইন ইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' },
  'err.reset_failed': { en: 'Failed to send password reset email. Please verify your address.', hi: 'पासवर्ड रीसेट ईमेल भेजने में विफल। कृपया अपना ईमेल जांचें।', bn: 'পাসওয়ার্ড রিসেট ইমেল পাঠানো যায়নি। ইমেল ঠিকানা যাচাই করুন।' },
  'err.step_save': { en: 'Failed to save step {step}. Please try again.', hi: 'चरण {step} सहेजने में विफल। कृपया पुनः प्रयास करें।', bn: 'ধাপ {step} সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' },
  'err.complete_profile': { en: 'Failed to complete profile. Please try again.', hi: 'प्रोफाइल पूर्ण करने में विफल। कृपया पुनः प्रयास करें।', bn: 'প্রোফাইল সম্পূর্ণ করতে ব্যর্থ। আবার চেষ্টা করুন।' },
  'err.unknown': { en: 'An unknown error occurred. Please try again.', hi: 'एक अज्ञात त्रुटि हुई। कृपया पुनः प्रयास करें।', bn: 'একটি অজানা ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' },
  'err.auth.wrong_credential': {
    en: 'Incorrect email or password. Please verify your credentials.',
    hi: 'गलत ईमेल या पासवर्ड। कृपया अपनी जानकारी की जांच करें।',
    bn: 'ভুল ইমেল বা পাসওয়ার্ড। অনুগ্রহ করে তথ্য যাচাই করুন।'
  },
  'err.auth.user_not_found': {
    en: 'No account found with this email address. Please sign up first.',
    hi: 'इस ईमेल पते से कोई खाता नहीं मिला। कृपया पहले साइन अप करें।',
    bn: 'এই ইমেলে কোনো অ্যাকাউন্ট পাওয়া যায়নি। আগে সাইন আপ করুন।'
  },
  'err.auth.email_in_use': {
    en: 'This email address is already in use by another account.',
    hi: 'यह ईमेल पता पहले से किसी अन्य खाते में उपयोग में है।',
    bn: 'এই ইমেল ঠিকানাটি ইতিমধ্যেই অন্য একটি অ্যাকাউন্টে ব্যবহৃত হয়েছে।'
  },
  'err.auth.operation_not_allowed': {
    en: 'This sign-in provider is currently disabled. Please enable Email/Password or Google provider in Firebase Console.',
    hi: 'यह साइन-इन विकल्प अभी निष्क्रिय है। कृपया Firebase Console में Email/Password या Google प्रदाता सक्षम करें।',
    bn: 'এই সাইন-ইন পদ্ধতিটি বর্তমানে নিষ্ক্রিয়। অনুগ্রহ করে Firebase Console-এ Email/Password বা Google চালু করুন।'
  },
  'err.auth.popup_closed': {
    en: 'Google sign-in was cancelled before completion.',
    hi: 'पूर्ण होने से पहले Google साइन-इन रद्द कर दिया गया।',
    bn: 'সম্পূর্ণ হওয়ার আগেই Google সাইন-ইন বাতিল করা হয়েছে।'
  },
  'err.auth.popup_blocked': {
    en: 'Sign-in pop-up was blocked by your browser. Please allow popups or use redirect.',
    hi: 'आपके ब्राउज़र द्वारा साइन-इन पॉप-अप ब्लॉक कर दिया गया। कृपया पॉप-अप की अनुमति दें।',
    bn: 'আপনার ব্রাউজার সাইন-ইন পপ-আপ ব্লক করেছে। পপ-আপ অনুমতি দিন।'
  },
  'err.auth.network': {
    en: 'Network connection error. Please check your internet connection.',
    hi: 'नेटवर्क कनेक्शन त्रुटि। कृपया अपना इंटरनेट कनेक्शन जांचें।',
    bn: 'নেটওয়ার্ক সংযোগ ত্রুটি। আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।'
  },
  'err.auth.unauthorized_domain': {
    en: 'This domain ({domain}) is not authorized in Firebase. Please add this domain under Firebase Console → Authentication → Settings → Authorized domains.',
    hi: 'यह डोमेन ({domain}) Firebase में अधिकृत नहीं है। कृपया इसे Firebase Console → Authentication → Settings → Authorized domains में जोड़ें।',
    bn: 'এই ডোমেইনটি ({domain}) Firebase-এ অনুমোদিত নয়। অনুগ্রহ করে Firebase Console → Authentication → Settings → Authorized domains-এ এটি যোগ করুন।'
  },
  'err.auth.user_disabled': {
    en: 'This student account has been disabled. Please contact support.',
    hi: 'यह छात्र खाता निष्क्रिय कर दिया गया है। कृपया सहायता से संपर्क करें।',
    bn: 'এই শিক্ষার্থী অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে। অনুগ্রহ করে সহায়তায় যোগাযোগ করুন।'
  },
  'err.auth.too_many_requests': {
    en: 'Too many unsuccessful attempts. Access is temporarily paused. Please try again shortly or reset your password.',
    hi: 'बहुत अधिक असफल प्रयास। पहुंच अस्थायी रूप से रोकी गई है। कृपया थोड़ी देर बाद प्रयास करें या पासवर्ड रीसेट करें।',
    bn: 'অনেকবার ব্যর্থ প্রচেষ্টার কারণে সাময়িকভাবে স্থগিত। একটু পরে চেষ্টা করুন অথবা পাসওয়ার্ড রিসেট করুন।'
  },
  'err.auth.requires_recent_login': {
    en: 'Please sign out and sign in again before deleting your account.',
    hi: 'खाता हटाने से पहले कृपया लॉग आउट करके पुनः साइन इन करें।',
    bn: 'অ্যাকাউন্ট মুছে ফেলার আগে অনুগ্রহ করে লগ আউট করে পুনরায় সাইন ইন করুন।'
  },
  'err.auth.account_exists_different_cred': {
    en: 'An account already exists with this email using a different sign-in method (such as Google). Please sign in with that method.',
    hi: 'इस ईमेल से पहले से ही किसी अन्य साइन-इन तरीके (जैसे Google) से खाता बना है। कृपया उसी तरीके से साइन इन करें।',
    bn: 'এই ইমেলে অন্য সাইন-ইন পদ্ধতি (যেমন Google) দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে সেই পদ্ধতিতে সাইন ইন করুন।'
  },
  'err.auth.invalid_api_key': {
    en: 'Firebase API key configuration is invalid. Please check your Firebase project settings.',
    hi: 'Firebase API कुंजी कॉन्फ़िगरेशन अमान्य है। कृपया अपनी Firebase प्रोजेक्ट सेटिंग्स जांचें।',
    bn: 'Firebase API কী কনফিগারেশন সঠিক নয়। অনুগ্রহ করে আপনার Firebase প্রজেক্ট সেটিংস পরীক্ষা করুন।'
  },
  'err.auth.internal_error': {
    en: 'Firebase authentication encountered an internal error. Please verify your Firebase setup and try again.',
    hi: 'Firebase प्रमाणीकरण में आंतरिक त्रुटि हुई। कृपया अपना Firebase सेटअप जांचें और पुनः प्रयास करें।',
    bn: 'Firebase অথেনটিকেশনে একটি অভ্যন্তরীণ ত্রুটি হয়েছে। অনুগ্রহ করে আপনার Firebase সেটআপ পরীক্ষা করে আবার চেষ্টা করুন।'
  },
  'err.auth.admin_restricted': {
    en: 'Account creation is currently restricted by Firebase project settings.',
    hi: 'Firebase प्रोजेक्ट सेटिंग्स द्वारा वर्तमान में खाता निर्माण प्रतिबंधित है।',
    bn: 'Firebase প্রজেক্ট সেটিংস দ্বারা বর্তমানে অ্যাকাউন্ট তৈরি সীমাবদ্ধ করা হয়েছে।'
  },
  'err.firestore.permission_denied': {
    en: 'Firestore permission denied while saving your student profile. Please check Firestore security rules.',
    hi: 'आपकी छात्र प्रोफाइल सहेजते समय Firestore अनुमति अस्वीकृत हुई। कृपया Firestore सुरक्षा नियम जांचें।',
    bn: 'আপনার শিক্ষার্থী প্রোফাইল সংরক্ষণের সময় Firestore অনুমতি প্রত্যাখ্যাত হয়েছে। অনুগ্রহ করে Firestore সুরক্ষা নিয়ম পরীক্ষা করুন।'
  },
  'err.firestore.unavailable': {
    en: 'Cloud Firestore is temporarily unavailable or offline. Please check your internet connection and try again.',
    hi: 'Cloud Firestore अस्थायी रूप से अनुपलब्ध या ऑफ़लाइन है। कृपया इंटरनेट जांचें और पुनः प्रयास करें।',
    bn: 'Cloud Firestore সাময়িকভাবে অনুপলব্ধ বা অফলাইন। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
  },
  'err.firestore.failed_precondition': {
    en: 'Database operation failed a required precondition. Please verify your Firestore database configuration.',
    hi: 'डेटाबेस संचालन आवश्यक पूर्वशर्त पूरी नहीं कर सका। कृपया अपना Firestore डेटाबेस कॉन्फ़िगरेशन जांचें।',
    bn: 'ডেটাবেস অপারেশন একটি প্রয়োজনীয় শর্ত পূরণ করতে পারেনি। অনুগ্রহ করে Firestore ডেটাবেস কনফিগারেশন পরীক্ষা করুন।'
  },
  'err.firestore.not_found': {
    en: 'Configured Firestore database or document was not found. Verify your projectId and database ID.',
    hi: 'कॉन्फ़िगर किया गया Firestore डेटाबेस या दस्तावेज़ नहीं मिला। कृपया अपना projectId और डेटाबेस ID जांचें।',
    bn: 'কনফিগার করা Firestore ডেটাবেস বা নথি পাওয়া যায়নি। আপনার projectId এবং ডেটাবেস ID যাচাই করুন।'
  },
  'err.firestore.write_failed': {
    en: 'Your profile could not be saved to Firestore. Please try creating your account again.',
    hi: 'आपकी प्रोफाइल Firestore में सहेजी नहीं जा सकी। कृपया पुनः खाता बनाने का प्रयास करें।',
    bn: 'আপনার প্রোফাইল Firestore-এ সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার অ্যাকাউন্ট তৈরি করার চেষ্টা করুন।'
  },
  'auth.signup_incomplete_hint': {
    en: 'Complete all mandatory fields validly and tick the consent box above to enable Create Account.',
    hi: 'खाता बनाएं बटन सक्रिय करने के लिए सभी अनिवार्य फ़ील्ड सही से भरें और ऊपर सहमति बॉक्स पर टिक करें।',
    bn: 'অ্যাকাউন্ট তৈরি করুন বোতাম সক্রিয় করতে সমস্ত বাধ্যতামূলক তথ্য সঠিকভাবে পূরণ করুন এবং উপরের সম্মতি বক্সে টিক দিন।'
  },

  // Onboarding Wizard
  'onboard.badge': { en: 'MANDATORY VERIFICATION', hi: 'अनिवार्य छात्र सत्यापन', bn: 'বাধ্যতামূলক শিক্ষার্থী যাচাই' },
  'onboard.title': { en: 'Complete Your Student Profile', hi: 'अपनी छात्र प्रोफाइल पूर्ण करें', bn: 'আপনার শিক্ষার্থী প্রোফাইল সম্পূর্ণ করুন' },
  'onboard.subtitle': {
    en: 'Indian scholarships require verified criteria. Complete all 4 steps to unlock official matching across 103+ schemes.',
    hi: 'भारतीय छात्रवृत्तियों के लिए सत्यापित विवरण आवश्यक हैं। 103+ योजनाओं में सटीक मिलान अनलॉक करने के लिए सभी 4 चरण पूरे करें।',
    bn: 'ভারতীয় বৃত্তির জন্য যাচাইকৃত তথ্য প্রয়োজন। 103+ প্রকল্পে অফিসিয়াল মিল দেখতে 4টি ধাপই সম্পূর্ণ করুন।'
  },
  'onboard.step_of': { en: 'Step {step} of 4', hi: 'चरण {step} / 4', bn: 'ধাপ {step} / 4' },
  'onboard.pct_complete': { en: '{pct}% Complete', hi: '{pct}% पूर्ण', bn: '{pct}% সম্পূর্ণ' },
  'onboard.tab_personal': { en: 'Personal', hi: 'व्यक्तिगत', bn: 'ব্যক্তিগত' },
  'onboard.tab_category': { en: 'Category', hi: 'श्रेणी', bn: 'শ্রেণি' },
  'onboard.tab_academic': { en: 'Academic', hi: 'शैक्षणिक', bn: 'শিক্ষাগত' },
  'onboard.tab_review': { en: 'Review', hi: 'समीक्षा', bn: 'পর্যালোচনা' },
  'onboard.step1_heading': { en: 'Step 1: Personal Details', hi: 'चरण 1: व्यक्तिगत विवरण', bn: 'ধাপ 1: ব্যক্তিগত তথ্য' },
  'onboard.step1_sub': {
    en: 'Exact details as printed on your Class 10 Board Marksheet and official ID.',
    hi: 'आपकी कक्षा 10 की बोर्ड अंकतालिका और आधिकारिक पहचान पत्र के अनुसार सटीक विवरण।',
    bn: 'আপনার মাধ্যমিক (Class 10) বোর্ড মার্কশিট ও সরকারি পরিচয়পত্র অনুযায়ী সঠিক তথ্য।'
  },
  'onboard.fullname_label': { en: 'Full Name (as on marksheet) *', hi: 'पूरा नाम (अंकतालिका अनुसार) *', bn: 'পুরো নাম (মার্কশিট অনুযায়ী) *' },
  'onboard.fullname_placeholder': { en: 'e.g. Priya Mukherjee', hi: 'उदा. Priya Mukherjee', bn: 'যেমন: Priya Mukherjee' },
  'onboard.fathername_label': { en: "Father's / Guardian's Full Name *", hi: 'पिता / अभिभावक का पूरा नाम *', bn: 'পিতা / অভিভাবকের পুরো নাম *' },
  'onboard.fathername_placeholder': { en: 'e.g. Subir Mukherjee', hi: 'उदा. Subir Mukherjee', bn: 'যেমন: Subir Mukherjee' },
  'onboard.mobile_label': { en: 'Indian Mobile Number (Aadhaar/DBT linked) *', hi: 'भारतीय मोबाइल नंबर (Aadhaar/DBT लिंक्ड) *', bn: 'ভারতীয় মোবাইল নম্বর (Aadhaar/DBT লিঙ্কড) *' },
  'onboard.mobile_signup_label': { en: 'Indian Mobile Number *', hi: 'भारतीय मोबाइल नंबर *', bn: 'ভারতীয় মোবাইল নম্বর *' },
  'onboard.mobile_hint': {
    en: 'Must be a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
    hi: '6, 7, 8, या 9 से शुरू होने वाला मान्य 10-अंकीय मोबाइल नंबर होना चाहिए।',
    bn: '6, 7, 8 বা 9 দিয়ে শুরু হওয়া বৈধ 10 অঙ্কের মোবাইল নম্বর হতে হবে।'
  },
  'onboard.dob_label': { en: 'Date of Birth *', hi: 'जन्मतिथि *', bn: 'জন্মতারিখ *' },
  'onboard.dob_signup_label': { en: 'Date of Birth (Age must be 14 to 40) *', hi: 'जन्मतिथि (आयु 14 से 40 वर्ष) *', bn: 'জন্মতারিখ (বয়স 14 থেকে 40 বছর) *' },
  'onboard.dob_hint': {
    en: 'Age must be between 14 and 40 years as per scholarship portal guidelines.',
    hi: 'छात्रवृत्ति पोर्टल दिशानिर्देशों के अनुसार आयु 14 से 40 वर्ष के बीच होनी चाहिए।',
    bn: 'বৃত্তি পোর্টালের নির্দেশিকা অনুযায়ী বয়স 14 থেকে 40 বছরের মধ্যে হতে হবে।'
  },
  'onboard.age_years': { en: 'Age: {age} years', hi: 'आयु: {age} वर्ष', bn: 'বয়স: {age} বছর' },
  'onboard.next_step2': { en: 'Next: Category & Background', hi: 'आगे: श्रेणी व पृष्ठभूमि', bn: 'পরবর্তী: শ্রেণি ও পটভূমি' },
  'onboard.step2_heading': { en: 'Step 2: Category & Background', hi: 'चरण 2: श्रेणी और पृष्ठभूमि', bn: 'ধাপ 2: শ্রেণি ও পটভূমি' },
  'onboard.step2_sub': {
    en: 'Government quotas, minority criteria, domicile, and annual family income range.',
    hi: 'सरकारी कोटा, अल्पसंख्यक मानदंड, मूल निवास और वार्षिक पारिवारिक आय सीमा।',
    bn: 'সরকারি কোটা, সংখ্যালঘু শর্ত, আবাসস্থল ও বার্ষিক পারিবারিক আয়ের সীমা।'
  },
  'onboard.gender_label': { en: 'Gender *', hi: 'लिंग *', bn: 'লিঙ্গ *' },
  'onboard.category_label': { en: 'Social Category (Caste / Quota) *', hi: 'सामाजिक श्रेणी (जाति / कोटा) *', bn: 'সামাজিক শ্রেণি (জাতি / কোটা) *' },
  'onboard.religion_label': {
    en: 'Religion / Minority Status (for National Minority Schemes like Aikyashree / NSP)',
    hi: 'धर्म / अल्पसंख्यक स्थिति (Aikyashree / NSP अल्पसंख्यक योजनाओं हेतु)',
    bn: 'ধর্ম / সংখ্যালঘু অবস্থান (Aikyashree / NSP সংখ্যালঘু প্রকল্পের জন্য)'
  },
  'onboard.state_label': { en: 'State of Permanent Domicile *', hi: 'स्थायी निवास राज्य *', bn: 'স্থায়ী আবাসিক রাজ্য *' },
  'onboard.pwd_title': {
    en: 'Person with Benchmark Disability (PwD / Divyangjan)',
    hi: 'बेंचमार्क दिव्यांगजन (PwD)',
    bn: 'বিশেষভাবে সক্ষম ব্যক্তি (PwD)'
  },
  'onboard.pwd_sub': {
    en: 'Unlocks AICTE Saksham and Central PwD schemes.',
    hi: 'AICTE Saksham और केंद्रीय PwD योजनाओं को अनलॉक करता है।',
    bn: 'AICTE Saksham ও কেন্দ্রীয় PwD প্রকল্পগুলো আনলক করে।'
  },
  'onboard.yes': { en: 'Yes', hi: 'हाँ', bn: 'হ্যাঁ' },
  'onboard.no': { en: 'No', hi: 'नहीं', bn: 'না' },
  'onboard.pwd_pct': { en: 'Disability Percentage:', hi: 'दिव्यांगता प्रतिशत:', bn: 'প্রতিবন্ধকতার শতাংশ:' },
  'onboard.pwd_pct_hint': {
    en: '% (Minimum 40% for official UDID schemes)',
    hi: '% (आधिकारिक UDID योजनाओं के लिए न्यूनतम 40%)',
    bn: '% (অফিসিয়াল UDID প্রকল্পের জন্য ন্যূনতম 40%)'
  },
  'onboard.income_label': { en: 'Annual Household Family Income Range *', hi: 'वार्षिक पारिवारिक आय सीमा *', bn: 'বার্ষিক পারিবারিক আয়ের সীমা *' },
  'onboard.next_step3': { en: 'Next: Academic Details', hi: 'आगे: शैक्षणिक विवरण', bn: 'পরবর্তী: শিক্ষাগত তথ্য' },
  'onboard.step3_heading': { en: 'Step 3: Academic Details', hi: 'चरण 3: शैक्षणिक विवरण', bn: 'ধাপ 3: শিক্ষাগত তথ্য' },
  'onboard.step3_sub': {
    en: 'Current course, institution name, and latest exam score.',
    hi: 'वर्तमान पाठ्यक्रम, संस्थान का नाम और पिछली परीक्षा के अंक।',
    bn: 'বর্তমান কোর্স, প্রতিষ্ঠানের নাম ও সর্বশেষ পরীক্ষার নম্বর।'
  },
  'onboard.study_level_label': { en: 'Current Level of Study *', hi: 'वर्तमान अध्ययन स्तर *', bn: 'বর্তমান শিক্ষার স্তর *' },
  'onboard.course_label': { en: 'Course / Stream Name *', hi: 'पाठ्यक्रम / संकाय का नाम *', bn: 'কোর্স / বিভাগের নাম *' },
  'onboard.course_placeholder': {
    en: 'e.g. B.Tech Computer Science / Class 12 Science / B.Sc Physics',
    hi: 'उदा. B.Tech Computer Science / Class 12 Science / B.Sc Physics',
    bn: 'যেমন: B.Tech Computer Science / Class 12 Science / B.Sc Physics'
  },
  'onboard.institute_label': { en: 'School / College / University Name *', hi: 'स्कूल / कॉलेज / विश्वविद्यालय का नाम *', bn: 'স্কুল / কলেজ / বিশ্ববিদ্যালয়ের নাম *' },
  'onboard.institute_placeholder': {
    en: 'e.g. Jadavpur University / Scottish Church College / KV Salt Lake',
    hi: 'उदा. Jadavpur University / Scottish Church College / KV Salt Lake',
    bn: 'যেমন: Jadavpur University / Scottish Church College / KV Salt Lake'
  },
  'onboard.marks_label': { en: 'Percentage (%) or CGPA *', hi: 'प्रतिशत (%) या CGPA *', bn: 'শতাংশ (%) বা CGPA *' },
  'onboard.marks_hint': { en: 'If CGPA out of 10, e.g. 8.5', hi: 'यदि CGPA (10 में से) है, उदा. 8.5', bn: 'যদি 10-এর মধ্যে CGPA হয়, যেমন 8.5' },
  'onboard.last_exam_label': { en: 'Last Exam Passed *', hi: 'पिछली उत्तीर्ण परीक्षा *', bn: 'সর্বশেষ উত্তীর্ণ পরীক্ষা *' },
  'onboard.last_exam_placeholder': { en: 'e.g. Class 12 Board / Semester 4', hi: 'उदा. Class 12 Board / Semester 4', bn: 'যেমন: Class 12 Board / Semester 4' },
  'onboard.passing_year_label': { en: 'Year of Passing *', hi: 'उत्तीर्ण वर्ष *', bn: 'উত্তীর্ণ হওয়ার বছর *' },
  'onboard.review_confirm_btn': { en: 'Review & Confirm', hi: 'समीक्षा और पुष्टि करें', bn: 'পর্যালোচনা ও নিশ্চিত করুন' },
  'onboard.step4_heading': { en: 'Step 4: Review Your Verified Profile', hi: 'चरण 4: अपनी सत्यापित प्रोफाइल की समीक्षा करें', bn: 'ধাপ 4: আপনার যাচাইকৃত প্রোফাইল পর্যালোচনা করুন' },
  'onboard.step4_sub': {
    en: 'Check that all entries match your educational certificates before finalizing your eligibility.',
    hi: 'अपनी पात्रता तय करने से पहले जांच लें कि सभी जानकारी आपके शैक्षणिक प्रमाणपत्रों से मेल खाती है।',
    bn: 'যোগ্যতা চূড়ান্ত করার আগে দেখে নিন সমস্ত তথ্য আপনার শিক্ষাগত শংসাপত্রের সাথে মিলছে কি না।'
  },
  'onboard.review_personal': { en: 'Personal & Guardian', hi: 'व्यक्तिगत व अभिभावक', bn: 'ব্যক্তিগত ও অভিভাবক' },
  'onboard.review_background': { en: 'Category, Domicile & Income', hi: 'श्रेणी, निवास व आय', bn: 'শ্রেণি, আবাসস্থল ও আয়' },
  'onboard.review_academic': { en: 'Current Academic Enrollment', hi: 'वर्तमान शैक्षणिक नामांकन', bn: 'বর্তমান শিক্ষাগত নথিভুক্তি' },
  'onboard.declaration': {
    en: 'Declaration: I hereby declare that all details submitted are genuine and correspond to my official academic and identity certificates. I understand that Yogya matches eligibility against public scholarship guidelines and that final awards are granted solely by respective government and institutional scholarship bodies.',
    hi: 'घोषणा: मैं एतद्द्वारा घोषित करता/करती हूँ कि प्रस्तुत सभी विवरण सत्य हैं और मेरे आधिकारिक शैक्षणिक व पहचान प्रमाणपत्रों के अनुरूप हैं। मैं समझता/समझती हूँ कि Yogya सार्वजनिक छात्रवृत्ति दिशानिर्देशों के आधार पर मिलान करता है और अंतिम निर्णय संबंधित सरकारी व संस्थागत निकायों द्वारा किया जाता है।',
    bn: 'ঘোষণা: আমি এতদ্বারা ঘোষণা করছি যে প্রদত্ত সমস্ত তথ্য সত্য এবং আমার সরকারি শিক্ষাগত ও পরিচয়পত্রের সাথে সামঞ্জস্যপূর্ণ। আমি বুঝি যে Yogya সরকারি বৃত্তির নির্দেশিকা অনুযায়ী যোগ্যতা যাচাই করে এবং চূড়ান্ত অনুমোদন সংশ্লিষ্ট সরকারি ও প্রাতিষ্ঠানিক সংস্থা দ্বারাই প্রদান করা হয়।'
  },
  'onboard.finalizing': { en: 'Finalizing Profile...', hi: 'प्रोफाइल अंतिम रूप ले रही है...', bn: 'প্রোফাইল চূড়ান্ত হচ্ছে...' },
  'onboard.unlock_btn': { en: 'Confirm & Unlock Scholarships', hi: 'पुष्टि करें और छात्रवृत्तियां अनलॉक करें', bn: 'নিশ্চিত করুন ও বৃত্তি আনলক করুন' },
  'onboard.field_name': { en: 'Name:', hi: 'नाम:', bn: 'নাম:' },
  'onboard.field_father': { en: "Father's Name:", hi: 'पिता का नाम:', bn: 'পিতার নাম:' },
  'onboard.field_phone': { en: 'Phone:', hi: 'फ़ोन:', bn: 'ফোন:' },
  'onboard.field_dob': { en: 'Date of Birth:', hi: 'जन्मतिथि:', bn: 'জন্মতারিখ:' },
  'onboard.field_gender': { en: 'Gender:', hi: 'लिंग:', bn: 'লিঙ্গ:' },
  'onboard.field_category': { en: 'Category:', hi: 'श्रेणी:', bn: 'শ্রেণি:' },
  'onboard.field_state': { en: 'State:', hi: 'राज्य:', bn: 'রাজ্য:' },
  'onboard.field_income': { en: 'Income Bracket:', hi: 'आय वर्ग:', bn: 'আয়ের সীমা:' },
  'onboard.field_religion': { en: 'Minority Status:', hi: 'अल्पसंख्यक स्थिति:', bn: 'সংখ্যালঘু অবস্থান:' },
  'onboard.field_disability': { en: 'Disability:', hi: 'दिव्यांगता:', bn: 'প্রতিবন্ধকতা:' },
  'onboard.field_level': { en: 'Level:', hi: 'स्तर:', bn: 'স্তর:' },
  'onboard.field_course': { en: 'Course:', hi: 'पाठ्यक्रम:', bn: 'কোর্স:' },
  'onboard.field_institute': { en: 'Institute:', hi: 'संस्थान:', bn: 'প্রতিষ্ঠান:' },
  'onboard.field_marks': { en: 'Marks/CGPA:', hi: 'अंक/CGPA:', bn: 'নম্বর/CGPA:' },
  'onboard.field_passing_year': { en: 'Passing Year:', hi: 'उत्तीर्ण वर्ष:', bn: 'উত্তীর্ণ বছর:' },
  'onboard.yrs': { en: 'yrs', hi: 'वर्ष', bn: 'বছর' },

  // Shared Dropdown Options (Gender, Category, Religion, Income, Academic Levels)
  'opt.gender.select': { en: 'Select Gender', hi: 'लिंग चुनें', bn: 'লিঙ্গ নির্বাচন করুন' },
  'opt.gender.female': { en: 'Female', hi: 'महिला', bn: 'মহিলা' },
  'opt.gender.female_girl': { en: 'Female (Girl Student)', hi: 'महिला (छात्रा)', bn: 'মহিলা (ছাত্রী)' },
  'opt.gender.male': { en: 'Male', hi: 'पुरुष', bn: 'পুরুষ' },
  'opt.gender.other': { en: 'Other', hi: 'अन्य', bn: 'অন্যান্য' },
  'opt.gender.trans_other': { en: 'Transgender / Other', hi: 'ट्रांसजेंडर / अन्य', bn: 'ট্রান্সজেন্ডার / অন্যান্য' },
  'opt.gender.prefer_not': { en: 'Prefer not to say', hi: 'बताना नहीं चाहते', bn: 'বলতে ইচ্ছুক নই' },

  'opt.religion.none': { en: 'None (General / Non-minority)', hi: 'कोई नहीं (सामान्य / गैर-अल्पसंख्यक)', bn: 'কিছুই নয় (সাধারণ / অ-সংখ্যালঘু)' },
  'opt.religion.muslim': { en: 'Muslim (Minority)', hi: 'मुस्लिम (अल्पसंख्यक)', bn: 'মুসলিম (সংখ্যালঘু)' },
  'opt.religion.christian': { en: 'Christian (Minority)', hi: 'ईसाई (अल्पसंख्यक)', bn: 'খ্রিস্টান (সংখ্যালঘু)' },
  'opt.religion.sikh': { en: 'Sikh (Minority)', hi: 'सिख (अल्पसंख्यक)', bn: 'শিখ (সংখ্যালঘু)' },
  'opt.religion.buddhist': { en: 'Buddhist (Minority)', hi: 'बौद्ध (अल्पसंख्यक)', bn: 'বৌদ্ধ (সংখ্যালঘু)' },
  'opt.religion.jain': { en: 'Jain (Minority)', hi: 'जैन (अल्पसंख्यक)', bn: 'জৈন (সংখ্যালঘু)' },
  'opt.religion.parsi': { en: 'Parsi (Minority)', hi: 'पारसी (अल्पसंख्यक)', bn: 'পারসি (সংখ্যালঘু)' },
  'opt.religion.other': { en: 'Other', hi: 'अन्य', bn: 'অন্যান্য' },

  'opt.income.under_1.5L': { en: 'Under ₹1,50,000 (₹1.5 Lakh/year)', hi: '₹1,50,000 से कम (₹1.5 लाख/वर्ष)', bn: '₹1,50,000-এর নিচে (₹1.5 লক্ষ/বছর)' },
  'opt.income.under_2.5L': { en: '₹1,50,000 – ₹2,50,000 (SVMCM / NSP cutoff)', hi: '₹1,50,000 – ₹2,50,000 (SVMCM / NSP सीमा)', bn: '₹1,50,000 – ₹2,50,000 (SVMCM / NSP সীমা)' },
  'opt.income.2.5L_4.5L': { en: '₹2,50,000 – ₹4,50,000 (Central Sector cutoff)', hi: '₹2,50,000 – ₹4,50,000 (Central Sector सीमा)', bn: '₹2,50,000 – ₹4,50,000 (Central Sector সীমা)' },
  'opt.income.4.5L_6L': { en: '₹4,50,000 – ₹6,00,000', hi: '₹4,50,000 – ₹6,00,000', bn: '₹4,50,000 – ₹6,00,000' },
  'opt.income.6L_8L': { en: '₹6,00,000 – ₹8,00,000 (OBC/EWS ceiling)', hi: '₹6,00,000 – ₹8,00,000 (OBC/EWS सीमा)', bn: '₹6,00,000 – ₹8,00,000 (OBC/EWS সীমা)' },
  'opt.income.above_8L': { en: 'Above ₹8,00,000', hi: '₹8,00,000 से अधिक', bn: '₹8,00,000-এর বেশি' },

  'opt.level.class_9_10': { en: 'Class 9–10 (Pre-Matric)', hi: 'कक्षा 9–10 (प्री-मैट्रिक)', bn: 'Class 9–10 (প্রি-ম্যাট্রিক)' },
  'opt.level.class_11_12': { en: 'Class 11–12 (Higher Secondary)', hi: 'कक्षा 11–12 (उच्च माध्यमिक)', bn: 'Class 11–12 (উচ্চ মাধ্যমিক)' },
  'opt.level.school': { en: 'School (Classes 5-12)', hi: 'स्कूल (कक्षा 5-12)', bn: 'স্কুল (Class 5-12)' },
  'opt.level.diploma': { en: 'Polytechnic Diploma & ITI', hi: 'पॉलिटेक्निक डिप्लोमा व ITI', bn: 'পলিটেকনিক ডিপ্লোমা ও ITI' },
  'opt.level.diploma_short': { en: 'Diploma / Polytechnic', hi: 'डिप्लोमा / पॉलिटेक्निक', bn: 'ডিপ্লোমা / পলিটেকনিক' },
  'opt.level.ug': { en: 'Undergraduate (UG / Degree)', hi: 'स्नातक (UG / डिग्री)', bn: 'স্নাতক (UG / ডিগ্রি)' },
  'opt.level.ug_short': { en: 'Undergraduate (UG)', hi: 'स्नातक (UG)', bn: 'স্নাতক (UG)' },
  'opt.level.pg': { en: 'Postgraduate (PG / Masters)', hi: 'स्नातकोत्तर (PG / मास्टर्स)', bn: 'স্নাতকোত্তর (PG / মাস্টার্স)' },
  'opt.level.pg_short': { en: 'Postgraduate (PG)', hi: 'स्नातकोत्तर (PG)', bn: 'স্নাতকোত্তর (PG)' },
  'opt.level.phd': { en: 'PhD / Research Fellowship', hi: 'PhD / शोध फेलोशिप', bn: 'PhD / গবেষণা ফেলোশিপ' },
  'opt.level.research_short': { en: 'Ph.D. & Research', hi: 'Ph.D. व शोध', bn: 'Ph.D. ও গবেষণা' },

  'opt.provider.wb': { en: 'West Bengal State', hi: 'पश्चिम बंगाल राज्य', bn: 'পশ্চিমবঙ্গ রাজ্য' },
  'opt.provider.central': { en: 'Central Government', hi: 'केंद्र सरकार', bn: 'কেন্দ্রীয় সরকার' },
  'opt.provider.private': { en: 'Private / Corporate Foundation', hi: 'निजी / कॉर्पोरेट फाउंडेशन', bn: 'বেসরকারি / কর্পোরেট ফাউন্ডেশন' },
  'opt.provider.fellowship': { en: 'Research & Fellowships', hi: 'शोध और फेलोशिप', bn: 'গবেষণা ও ফেলোশিপ' },
  'opt.provider.other': { en: 'Trusts & Other', hi: 'ट्रस्ट और अन्य', bn: 'ট্রাস্ট ও অন্যান্য' },

  'opt.cat.sc': { en: 'Scheduled Caste (SC)', hi: 'अनुसूचित जाति (SC)', bn: 'তফসিলি জাতি (SC)' },
  'opt.cat.st': { en: 'Scheduled Tribe (ST)', hi: 'अनुसूचित जनजाति (ST)', bn: 'তফসিলি উপজাতি (ST)' },
  'opt.cat.obc': { en: 'Other Backward Classes (OBC)', hi: 'अन्य पिछड़ा वर्ग (OBC)', bn: 'অন্যান্য অনগ্রসর শ্রেণি (OBC)' },
  'opt.cat.minority': { en: 'Notified Minorities', hi: 'अधिसूचित अल्पसंख्यक', bn: 'বিজ্ঞপ্তিকৃত সংখ্যালঘু' },
  'opt.cat.ews': { en: 'Economically Weaker Section (EWS)', hi: 'आर्थिक रूप से कमजोर वर्ग (EWS)', bn: 'অর্থনৈতিকভাবে দুর্বল শ্রেণি (EWS)' },
  'opt.cat.general': { en: 'General / All Open', hi: 'सामान्य / सभी के लिए खुला', bn: 'সাধারণ / সবার জন্য উন্মুক্ত' },

  // Dashboard
  'dashboard.fraud_title': {
    en: 'Official Anti-Fraud Warning',
    hi: 'आधिकारिक धोखाधड़ी-रोधी चेतावनी',
    bn: 'অফিসিয়াল প্রতারণা-বিরোধী সতর্কতা'
  },
  'dashboard.fraud_bold': {
    en: 'Never pay money to anyone for scholarships.',
    hi: 'छात्रवृत्ति के लिए कभी किसी को पैसे न दें।',
    bn: 'বৃত্তির জন্য কখনোই কাউকে টাকা দেবেন না।'
  },
  'dashboard.fraud_body': {
    en: 'Genuine Central (NSP), State (SVMCM / Oasis / Aikyashree), and CSR foundation schemes never charge application, registration, or processing fees. Always apply directly on verified government or foundation portals.',
    hi: 'असली केंद्रीय (NSP), राज्य (SVMCM / Oasis / Aikyashree), और CSR फाउंडेशन योजनाएं कभी भी आवेदन, पंजीकरण या प्रोसेसिंग शुल्क नहीं लेतीं। हमेशा सत्यापित आधिकारिक पोर्टल पर ही आवेदन करें।',
    bn: 'আসল কেন্দ্রীয় (NSP), রাজ্য (SVMCM / Oasis / Aikyashree), এবং CSR ফাউন্ডেশন প্রকল্প কখনোই আবেদন, নিবন্ধন বা প্রসেসিং ফি নেয় না। সর্বদা যাচাইকৃত সরকারি বা ফাউন্ডেশন পোর্টালে সরাসরি আবেদন করুন।'
  },
  'dashboard.email_pending': {
    en: 'Email verification pending for {email}',
    hi: '{email} के लिए ईमेल सत्यापन लंबित है',
    bn: '{email}-এর জন্য ইমেল যাচাই বাকি আছে'
  },
  'dashboard.email_pending_sub': {
    en: 'Please verify your email address to enable direct portal notifications and scholarship deadline reminders.',
    hi: 'पोर्टल सूचनाएं और अंतिम तिथि रिमाइंडर पाने के लिए कृपया अपना ईमेल पता सत्यापित करें।',
    bn: 'সরাসরি পোর্টাল বিজ্ঞপ্তি ও শেষ তারিখের রিমাইন্ডার পেতে আপনার ইমেল ঠিকানা যাচাই করুন।'
  },
  'dashboard.email_sent_notice': {
    en: 'Verification link sent! Please check your inbox and spam folder.',
    hi: 'सत्यापन लिंक भेज दिया गया! कृपया अपना इनबॉक्स और स्पैम फ़ोल्डर जांचें।',
    bn: 'যাচাইকরণ লিঙ্ক পাঠানো হয়েছে! অনুগ্রহ করে ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।'
  },
  'dashboard.greeting': { en: 'Hello', hi: 'नमस्ते', bn: 'নমস্কার' },
  'dashboard.verified_badge': { en: 'Profile Verified', hi: 'प्रोफाइल सत्यापित', bn: 'প্রোফাইল যাচাইকৃত' },
  'dashboard.matching_summary': {
    en: 'Matching your academic score ({marks}%), income ceiling (₹{income}), and category against 103+ schemes.',
    hi: 'आपके शैक्षणिक अंक ({marks}%), आय सीमा (₹{income}), और श्रेणी का 103+ योजनाओं से मिलान।',
    bn: 'আপনার শিক্ষাগত নম্বর ({marks}%), আয়ের সীমা (₹{income}), এবং শ্রেণির সঙ্গে 103+ প্রকল্পের মিল।'
  },
  'dashboard.explore_all': { en: 'Explore All {count}', hi: 'सभी {count} देखें', bn: 'সব {count}টি দেখুন' },
  'dashboard.card_eligible': { en: 'Eligible Schemes', hi: 'योग्य योजनाएं', bn: 'যোগ্য প্রকল্প' },
  'dashboard.card_eligible_sub': { en: 'You fulfill 100% of the criteria', hi: 'आप 100% पात्रता शर्तें पूरी करते हैं', bn: 'আপনি 100% শর্ত পূরণ করেন' },
  'dashboard.card_almost': { en: 'Partially Eligible', hi: 'आंशिक योग्य', bn: 'আংশিক যোগ্য' },
  'dashboard.card_almost_sub': { en: 'Check conditions or missing details', hi: 'शर्तें या अधूरा विवरण जांचें', bn: 'শর্তাবলি বা অসম্পূর্ণ তথ্য দেখুন' },
  'dashboard.card_not': { en: 'Not Eligible', hi: 'अयोग्य', bn: 'অযোগ্য' },
  'dashboard.card_not_sub': { en: 'Specific quota or domicile unfulfilled', hi: 'विशेष कोटा या निवास शर्त पूरी नहीं', bn: 'নির্দিষ্ট কোটা বা আবাসিক শর্ত পূরণ হয়নি' },
  'dashboard.tracker_label': { en: 'Tracker:', hi: 'ट्रैकर:', bn: 'ট্র্যাকার:' },
  'dashboard.tracker_all': { en: 'ALL', hi: 'सभी', bn: 'সব' },
  'dashboard.search_placeholder': {
    en: 'Search scheme name, provider, or keyword...',
    hi: 'योजना का नाम, प्रदाता या कीवर्ड खोजें...',
    bn: 'প্রকল্পের নাম, প্রদানকারী বা কীওয়ার্ড খুঁজুন...'
  },
  'dashboard.filter_all_types': { en: 'All Types', hi: 'सभी प्रकार', bn: 'সব ধরন' },
  'dashboard.filter_central': { en: 'Central Govt', hi: 'केंद्र सरकार', bn: 'কেন্দ্রীয় সরকার' },
  'dashboard.filter_state': { en: 'State Govt', hi: 'राज्य सरकार', bn: 'রাজ্য সরকার' },
  'dashboard.filter_private': { en: 'Private / Trust', hi: 'निजी / ट्रस्ट', bn: 'বেসরকারি / ট্রাস্ট' },
  'dashboard.filter_all_states': { en: 'All States', hi: 'सभी राज्य', bn: 'সব রাজ্য' },
  'dashboard.filter_all_india': { en: 'All India (Central)', hi: 'अखिल भारतीय (केंद्रीय)', bn: 'সর্বভারতীয় (কেন্দ্রীয়)' },
  'dashboard.filter_all_levels': { en: 'All Levels', hi: 'सभी स्तर', bn: 'সব স্তর' },
  'dashboard.sort_match': { en: 'Sort by Match %', hi: 'मिलान % के अनुसार', bn: 'মিল % অনুযায়ী' },
  'dashboard.sort_deadline': { en: 'Sort by Deadline', hi: 'अंतिम तिथि के अनुसार', bn: 'শেষ তারিখ অনুযায়ী' },
  'dashboard.list_eligible': { en: 'Eligible Scholarships for You', hi: 'आपके लिए योग्य छात्रवृत्तियां', bn: 'আপনার জন্য যোগ্য বৃত্তি' },
  'dashboard.list_almost': { en: 'Partially Eligible (Missing Requirements)', hi: 'आंशिक योग्य (आवश्यक शर्तें बाकी)', bn: 'আংশিক যোগ্য (বাকি শর্তাবলি)' },
  'dashboard.list_not': { en: 'Not Eligible (Criteria Breakdown)', hi: 'अयोग्य (पात्रता विवरण)', bn: 'অযোগ্য (শর্তের বিবরণ)' },
  'dashboard.empty_title': {
    en: 'No scholarships match your active filters',
    hi: 'आपके सक्रिय फिल्टर से कोई छात्रवृत्ति मेल नहीं खाती',
    bn: 'আপনার সক্রিয় ফিল্টারের সাথে কোনো বৃত্তি মিলছে না'
  },
  'dashboard.empty_sub': {
    en: 'Try switching the application tracker filter to "ALL", or clearing your search keywords.',
    hi: 'आवेदन ट्रैकर फिल्टर को "सभी" पर सेट करें या खोज शब्द हटाएं।',
    bn: 'অ্যাপ্লিকেশন ট্র্যাকার ফিল্টার "সব"-এ পরিবর্তন করুন বা অনুসন্ধানের শব্দ মুছুন।'
  },
  'dashboard.amount_label': { en: 'Amount:', hi: 'राशि:', bn: 'পরিমাণ:' },
  'dashboard.as_per_norms': { en: 'As per norms', hi: 'नियमानुसार', bn: 'নিয়ম অনুযায়ী' },
  'dashboard.deadline_label': { en: 'Deadline:', hi: 'अंतिम तिथि:', bn: 'শেষ তারিখ:' },
  'dashboard.days_left': { en: '{days} days left ({date})', hi: '{days} दिन शेष ({date})', bn: '{days} দিন বাকি ({date})' },
  'dashboard.check_portal': { en: 'Check Portal', hi: 'पोर्टल देखें', bn: 'পোর্টাল দেখুন' },
  'dashboard.reason_label': { en: 'Reason:', hi: 'कारण:', bn: 'কারণ:' },
  'dashboard.tracker_status': { en: 'My Status:', hi: 'मेरी स्थिति:', bn: 'আমার অবস্থান:' },

  // Application Tracker Statuses
  'status.not_started': { en: 'Not Started', hi: 'शुरू नहीं किया', bn: 'শুরু হয়নি' },
  'status.in_progress': { en: 'In Progress', hi: 'प्रक्रिया जारी', bn: 'চলমান' },
  'status.applied': { en: 'Applied', hi: 'आवेदन किया', bn: 'আবেদন করা হয়েছে' },
  'status.awarded': { en: 'Awarded 🎉', hi: 'स्वीकृत 🎉', bn: 'মঞ্জুর হয়েছে 🎉' },
  'status.rejected': { en: 'Rejected', hi: 'अस्वीकृत', bn: 'প্রত্যাখ্যাত' },
  'status.all_saved': { en: 'All Saved', hi: 'सभी सहेजी गई', bn: 'সব সংরক্ষিত' },

  // StatusBadge & MatchResultBadge
  'badge.open': { en: 'Open', hi: 'खुला है', bn: 'খোলা আছে' },
  'badge.closing_soon': { en: 'Closing soon', hi: 'जल्द बंद हो रहा है', bn: 'শীঘ্রই বন্ধ হচ্ছে' },
  'badge.approved': { en: 'Approved', hi: 'स्वीकृत', bn: 'অনুমোদিত' },
  'badge.rejected': { en: 'Rejected', hi: 'अस्वीकृत', bn: 'প্রত্যাখ্যাত' },
  'badge.till': { en: 'Till {date}', hi: 'अंतिम: {date}', bn: 'শেষ: {date}' },
  'badge.closed': { en: 'Closed', hi: 'बंद', bn: 'বন্ধ' },
  'badge.check_official': { en: 'Check official site', hi: 'आधिकारिक साइट देखें', bn: 'অফিসিয়াল সাইট দেখুন' },
  'badge.exam_cycle': { en: 'Exam-cycle based', hi: 'परीक्षा चक्र आधारित', bn: 'পরীক্ষা-চক্র ভিত্তিক' },
  'badge.renewal_only': { en: 'Renewal only', hi: 'केवल नवीनीकरण', bn: 'শুধুমাত্র নবায়ন' },
  'badge.discontinued': { en: 'Discontinued', hi: 'बंद/समाप्त', bn: 'বন্ধ হয়েছে' },
  'match.likely': { en: 'Likely eligible', hi: 'संभवतः योग्य', bn: 'সম্ভবত যোগ্য' },
  'match.possibly': { en: 'Possibly eligible', hi: 'आंशिक योग्य', bn: 'আংশিক যোগ্য' },
  'match.not': { en: 'Not eligible', hi: 'अयोग्य', bn: 'অযোগ্য' },
  'match.check_profile': { en: 'Check eligibility', hi: 'पात्रता जांचें', bn: 'যোগ্যতা যাচাই করুন' },
  'match.check_site': { en: 'Check official site', hi: 'पोर्टल देखें', bn: 'অফিসিয়াল সাইট দেখুন' },

  // Scholarships Directory
  'dir.title': { en: 'Indian Scholarships Directory', hi: 'भारतीय छात्रवृत्ति डायरेक्टरी', bn: 'ভারতীয় বৃত্তি ডিরেক্টরি' },
  'dir.showing': {
    en: 'Showing {shown} of {total} verified schemes. Open schemes prioritised by deadline.',
    hi: '{total} में से {shown} सत्यापित योजनाएं दिख रही हैं। खुली योजनाएं अंतिम तिथि के अनुसार क्रमबद्ध हैं।',
    bn: '{total}টি যাচাইকৃত প্রকল্পের মধ্যে {shown}টি দেখাচ্ছে। খোলা প্রকল্পগুলো শেষ তারিখ অনুযায়ী সাজানো।'
  },
  'dir.filter_title': { en: 'Filter Directory', hi: 'डायरेक्टरी फिल्टर करें', bn: 'ডিরেক্টরি ফিল্টার করুন' },
  'dir.filter_modal_title': { en: 'Filter Scholarships', hi: 'छात्रवृत्ति फिल्टर करें', bn: 'বৃত্তি ফিল্টার করুন' },
  'dir.search_label': { en: 'Search', hi: 'खोज', bn: 'অনুসন্ধান' },
  'dir.search_placeholder': { en: 'Scheme name, keyword...', hi: 'योजना का नाम, कीवर्ड...', bn: 'প্রকল্পের নাম, কীওয়ার্ড...' },
  'dir.eligibility_filter': { en: 'Eligibility Status', hi: 'पात्रता स्थिति', bn: 'যোগ্যতার অবস্থা' },
  'dir.eligibility_all': { en: 'All Match Tiers', hi: 'सभी पात्रता स्तर', bn: 'সব যোগ্যতা স্তর' },
  'dir.eligibility_eligible': { en: '100% Eligible Only', hi: 'केवल 100% योग्य', bn: 'শুধুমাত্র 100% যোগ্য' },
  'dir.eligibility_almost': { en: 'Partially Eligible (Needs Review)', hi: 'आंशिक योग्य (समीक्षा आवश्यक)', bn: 'আংশিক যোগ্য (পর্যালোচনা প্রয়োজন)' },
  'dir.eligibility_not': { en: 'Not Eligible', hi: 'अयोग्य', bn: 'অযোগ্য' },
  'dir.amount_filter': { en: 'Scholarship Amount', hi: 'छात्रवृत्ति राशि', bn: 'বৃত্তির পরিমাণ' },
  'dir.amount_all': { en: 'Any Amount', hi: 'कोई भी राशि', bn: 'যেকোনো পরিমাণ' },
  'dir.amount_above_50k': { en: 'Above ₹50,000 / year', hi: '₹50,000 / वर्ष से अधिक', bn: '₹50,000 / বছরের বেশি' },
  'dir.amount_25k_50k': { en: '₹25,000 - ₹50,000 / year', hi: '₹25,000 - ₹50,000 / वर्ष', bn: '₹25,000 - ₹50,000 / বছর' },
  'dir.amount_under_25k': { en: 'Under ₹25,000 / year', hi: '₹25,000 / वर्ष से कम', bn: '₹25,000 / বছরের কম' },
  'dir.state_filter': { en: 'State of Domicile', hi: 'मूल निवास राज्य', bn: 'আবাসিক রাজ্য' },
  'dir.state_all': { en: 'All States / Central', hi: 'सभी राज्य / केंद्र', bn: 'সব রাজ্য / কেন্দ্রীয়' },
  'dir.state_wb': { en: 'West Bengal Domicile', hi: 'पश्चिम बंगाल मूल निवासी', bn: 'পশ্চিমবঙ্গের বাসিন্দা' },
  'dir.provider_filter': { en: 'Provider Type', hi: 'प्रदाता का प्रकार', bn: 'প্রদানকারীর ধরন' },
  'dir.provider_all': { en: 'All Providers', hi: 'सभी प्रदाता', bn: 'সব প্রদানকারী' },
  'dir.level_filter': { en: 'Education Level', hi: 'शिक्षा का स्तर', bn: 'শিক্ষার স্তর' },
  'dir.level_all': { en: 'All Levels', hi: 'सभी स्तर', bn: 'সব স্তর' },
  'dir.category_filter': { en: 'Social Category', hi: 'सामाजिक श्रेणी', bn: 'সামাজিক শ্রেণি' },
  'dir.category_all': { en: 'All Categories', hi: 'सभी श्रेणियां', bn: 'সব শ্রেণি' },
  'dir.open_only': { en: 'Currently OPEN only', hi: 'केवल वर्तमान में खुली योजनाएं', bn: 'শুধুমাত্র বর্তমানে খোলা প্রকল্প' },
  'dir.wb_only': { en: 'West Bengal only (SVMCM, Oasis...)', hi: 'केवल पश्चिम बंगाल (SVMCM, Oasis...)', bn: 'শুধুমাত্র পশ্চিমবঙ্গ (SVMCM, Oasis...)' },
  'dir.girls_only': { en: 'For Girl Students only', hi: 'केवल छात्राओं के लिए', bn: 'শুধুমাত্র ছাত্রীদের জন্য' },
  'dir.disability_only': { en: 'For Persons with Disability (PwD)', hi: 'दिव्यांगजन (PwD) के लिए', bn: 'বিশেষভাবে সক্ষমদের (PwD) জন্য' },
  'dir.view_cards': { en: 'Cards', hi: 'कार्ड', bn: 'কার্ড' },
  'dir.view_table': { en: 'Table', hi: 'तालिका', bn: 'টেবিল' },
  'dir.applied_chips': { en: 'Applied:', hi: 'लागू:', bn: 'প্রয়োগকৃত:' },
  'dir.chip_open': { en: 'Open Now', hi: 'अभी खुली', bn: 'এখন খোলা' },
  'dir.chip_girls': { en: 'Girls Only', hi: 'केवल छात्राएं', bn: 'শুধু ছাত্রী' },
  'dir.chip_pwd': { en: 'Disability (PwD)', hi: 'दिव्यांग (PwD)', bn: 'প্রতিবন্ধী (PwD)' },
  'dir.chip_cat': { en: 'Category: {cat}', hi: 'श्रेणी: {cat}', bn: 'শ্রেণি: {cat}' },
  'dir.empty_title': { en: 'No scholarships match your filters', hi: 'कोई छात्रवृत्ति आपके फिल्टर से मेल नहीं खाती', bn: 'আপনার ফিল্টারের সাথে কোনো বৃত্তি মিলছে না' },
  'dir.empty_sub': {
    en: 'Try widening your selection or clear specific toggles like "Open now" or category filters.',
    hi: 'कृपया अपने फिल्टर बदलें या "अभी खुली" जैसे विकल्प हटाकर फिर से देखें।',
    bn: 'আপনার ফিল্টার প্রসারিত করুন অথবা "এখন খোলা"-র মতো নির্দিষ্ট টগল বন্ধ করে দেখুন।'
  },
  'dir.show_results': { en: 'Show {count} Results', hi: '{count} परिणाम देखें', bn: '{count}টি ফলাফল দেখুন' },
  'dir.table_name': { en: 'Scheme Name', hi: 'योजना का नाम', bn: 'প্রকল্পের নাম' },
  'dir.table_provider': { en: 'Provider', hi: 'प्रदाता', bn: 'প্রদানকারী' },
  'dir.table_level': { en: 'Level', hi: 'स्तर', bn: 'স্তর' },
  'dir.table_status': { en: 'Status', hi: 'स्थिति', bn: 'অবস্থা' },
  'dir.table_match': { en: 'Your Match', hi: 'आपकी पात्रता', bn: 'আপনার মিল' },
  'dir.table_action': { en: 'Action', hi: 'कार्रवाई', bn: 'পদক্ষেপ' },
  'dir.ongoing_cycle': { en: 'Ongoing / Cycle', hi: 'निरंतर / चक्र आधारित', bn: 'চলমান / চক্রভিত্তিক' },

  // Sort Options
  'sort.eligible_first': { en: 'Sort: Eligible First (Recommended)', hi: 'क्रम: योग्य योजनाएं पहले (सुझाया गया)', bn: 'ক্রম: যোগ্য আগে (প্রস্তাবিত)' },
  'sort.amount_desc': { en: 'Sort: Amount (Highest First)', hi: 'क्रम: राशि (अधिक से कम)', bn: 'ক্রম: পরিমাণ (সর্বোচ্চ আগে)' },
  'sort.deadline_asc': { en: 'Sort: Deadline (Open First)', hi: 'क्रम: अंतिम तिथि (पहले बंद होने वाली)', bn: 'ক্রম: শেষ তারিখ (আগে বন্ধ)' },
  'sort.deadline_desc': { en: 'Sort: Deadline (Latest First)', hi: 'क्रम: अंतिम तिथि (बाद में)', bn: 'ক্রম: শেষ তারিখ (পরে)' },
  'sort.name_asc': { en: 'Sort: Scheme Name (A-Z)', hi: 'क्रम: योजना का नाम (A-Z)', bn: 'ক্রম: প্রকল্পের নাম (A-Z)' },
  'sort.provider': { en: 'Sort: Provider Category', hi: 'क्रम: प्रदाता अनुसार', bn: 'ক্রম: প্রদানকারী অনুযায়ী' },

  // Card Content
  'card.docs_ready': { en: 'Docs Ready', hi: 'दस्तावेज़ तैयार', bn: 'নথি প্রস্তুত' },
  'card.ready': { en: 'Ready', hi: 'तैयार', bn: 'প্রস্তুত' },
  'card.amount_label': { en: 'Amount / Award', hi: 'राशि / सहायता', bn: 'পরিমাণ / অনুদান' },
  'card.grant_waiver': { en: 'Grant & Waiver', hi: 'अनुदान व शुल्क माफी', bn: 'অনুদান ও ফি মকুব' },
  'card.deadline_label': { en: 'Deadline', hi: 'अंतिम तिथि', bn: 'শেষ তারিখ' },
  'card.check_official': { en: 'Check Official Site', hi: 'आधिकारिक साइट देखें', bn: 'অফিসিয়াল সাইট দেখুন' },
  'card.match_score': { en: 'Match', hi: 'मेल', bn: 'মিল' },
  'card.save_later': { en: 'Save for later', hi: 'बाद के लिए सेव करें', bn: 'পরে দেখার জন্য সংরক্ষণ করুন' },
  'card.remove_bookmark': { en: 'Remove bookmark', hi: 'बुकमार्क हटाएं', bn: 'বুকমার্ক সরান' },

  // Scholarship Detail Page
  'detail.not_found_title': { en: 'Scholarship Not Found', hi: 'छात्रवृत्ति नहीं मिली', bn: 'বৃত্তি পাওয়া যায়নি' },
  'detail.not_found_sub': {
    en: 'The scholarship ID you requested does not exist in our directory.',
    hi: 'आपके द्वारा खोजी गई छात्रवृत्ति आईडी हमारी डायरेक्टरी में उपलब्ध नहीं है।',
    bn: 'আপনি যে বৃত্তির আইডি খুঁজছেন তা আমাদের ডিরেক্টরিতে নেই।'
  },
  'detail.back_directory': { en: 'Back to Directory', hi: 'डायरेक्टरी पर वापस जाएं', bn: 'ডিরেক্টরিতে ফিরুন' },
  'detail.scheme_suffix': { en: '{provider} Scheme', hi: '{provider} योजना', bn: '{provider} প্রকল্প' },
  'detail.benefit': { en: 'Scholarship Benefit:', hi: 'छात्रवृत्ति लाभ:', bn: 'বৃত্তির সুবিধা:' },
  'detail.eligibility_title': { en: 'Full Eligibility Criteria', hi: 'पूर्ण पात्रता मानदंड', bn: 'সম্পূর্ণ যোগ্যতার শর্তাবলি' },
  'detail.how_to_apply': { en: 'How to Apply', hi: 'आवेदन कैसे करें', bn: 'কীভাবে আবেদন করবেন' },
  'detail.rule_domicile': { en: 'Domicile:', hi: 'निवास:', bn: 'আবাসস্থল:' },
  'detail.rule_wb_domicile': { en: 'Must be a permanent resident of West Bengal.', hi: 'पश्चिम बंगाल का स्थायी निवासी होना अनिवार्य है।', bn: 'পশ্চিমবঙ্গের স্থায়ী বাসিন্দা হতে হবে।' },
  'detail.rule_income': { en: 'Income Ceiling:', hi: 'आय सीमा:', bn: 'আয়ের সীমা:' },
  'detail.rule_income_val': { en: 'Max ₹{amount}/year.', hi: 'अधिकतम ₹{amount}/वर्ष।', bn: 'সর্বোচ্চ ₹{amount}/বছর।' },
  'detail.rule_min12': { en: 'Minimum 12th Marks:', hi: 'न्यूनतम 12वीं के अंक:', bn: 'ন্যূনতম 12শ শ্রেণির নম্বর:' },
  'detail.rule_min10': { en: 'Minimum 10th Marks:', hi: 'न्यूनतम 10वीं के अंक:', bn: 'ন্যূনতম 10ম শ্রেণির নম্বর:' },
  'detail.rule_pct_req': { en: '{pct}% required.', hi: '{pct}% आवश्यक।', bn: '{pct}% প্রয়োজন।' },
  'detail.rule_gender': { en: 'Gender:', hi: 'लिंग:', bn: 'লিঙ্গ:' },
  'detail.rule_girls_only': { en: 'Exclusively for girl students.', hi: 'केवल छात्राओं के लिए।', bn: 'শুধুমাত্র ছাত্রীদের জন্য।' },
  'detail.rule_categories': { en: 'Reserved Categories:', hi: 'आरक्षित श्रेणियां:', bn: 'সংরক্ষিত শ্রেণি:' },
  'detail.docs_title': { en: 'Documents Required for Application', hi: 'आवेदन के लिए आवश्यक दस्तावेज़', bn: 'আবেদনের জন্য প্রয়োজনীয় নথিপত্র' },
  'detail.manage_docs': { en: 'Manage Documents', hi: 'दस्तावेज़ प्रबंधित करें', bn: 'নথিপত্র পরিচালনা করুন' },
  'detail.docs_sub': {
    en: 'Check off which certificates you already have in your checklist. Digital scans must be clear and legible.',
    hi: 'जांचें कि आपकी चेकलिस्ट में कौन-से प्रमाणपत्र तैयार हैं। डिजिटल स्कैन स्पष्ट और पठनीय होने चाहिए।',
    bn: 'আপনার চেকলিস্টে কোন শংসাপত্রগুলো প্রস্তুত আছে তা দেখুন। ডিজিটাল স্ক্যান স্পষ্ট ও পাঠযোগ্য হতে হবে।'
  },
  'detail.doc_ready': { en: 'Ready in your checklist', hi: 'चेकलिस्ट में तैयार', bn: 'চেকলিস্টে প্রস্তুত' },
  'detail.doc_pending': { en: 'Pending preparation', hi: 'तैयारी बाकी है', bn: 'প্রস্তুতি বাকি' },
  'detail.match_analysis': { en: 'Your Match Analysis', hi: 'आपका पात्रता विश्लेषण', bn: 'আপনার যোগ্যতা বিশ্লেষণ' },
  'detail.match_pct': { en: '{pct}% Match', hi: '{pct}% मिलान', bn: '{pct}% মিল' },
  'detail.why_matches': { en: 'Why this matches:', hi: 'यह क्यों मेल खाता है:', bn: 'কেন এটি মিলেছে:' },
  'detail.limitations': { en: 'Eligibility limitations:', hi: 'पात्रता सीमाएं:', bn: 'যোগ্যতার সীমাবদ্ধতা:' },
  'detail.fill_profile_prompt': {
    en: 'Fill in your student profile to automatically evaluate your percentage, domicile, category, and income.',
    hi: 'अपने अंक, निवास, श्रेणी और आय का स्वतः मूल्यांकन करने के लिए अपनी छात्र प्रोफाइल भरें।',
    bn: 'আপনার নম্বর, আবাসস্থল, শ্রেণি ও আয় স্বয়ংক্রিয়ভাবে যাচাই করতে শিক্ষার্থী প্রোফাইল পূরণ করুন।'
  },
  'detail.complete_my_profile': { en: 'Complete My Profile →', hi: 'मेरी प्रोफाइल पूर्ण करें →', bn: 'আমার প্রোফাইল সম্পূর্ণ করুন →' },
  'detail.closing_date': { en: 'Closing Date: {date}', hi: 'अंतिम तिथि: {date}', bn: 'শেষ তারিখ: {date}' },
  'detail.days_remaining_cycle': {
    en: '{days} days remaining in this cycle',
    hi: 'इस चक्र में {days} दिन शेष हैं',
    bn: 'এই চক্রে {days} দিন বাকি আছে'
  },
  'detail.day_remaining_cycle': {
    en: '1 day remaining in this cycle',
    hi: 'इस चक्र में 1 दिन शेष है',
    bn: 'এই চক্রে 1 দিন বাকি আছে'
  },
  'detail.cycle_completed': {
    en: 'Cycle completed. Check for renewal or next cycle.',
    hi: 'चक्र समाप्त। नवीनीकरण या अगले चक्र की जांच करें।',
    bn: 'চক্র শেষ হয়েছে। নবায়ন বা পরবর্তী চক্রের জন্য দেখুন।'
  },
  'detail.check_college_portal': {
    en: 'Check college notice board or state department portal for application procedure.',
    hi: 'आवेदन प्रक्रिया के लिए कॉलेज नोटिस बोर्ड या राज्य विभाग पोर्टल देखें।',
    bn: 'আবেদন পদ্ধতির জন্য কলেজের নোটিশ বোর্ড বা রাজ্য দপ্তরের পোর্টাল দেখুন।'
  },
  'detail.tracker_label': { en: 'Application Status in Your Tracker:', hi: 'आपके ट्रैकर में आवेदन स्थिति:', bn: 'আপনার ট্র্যাকারে আবেদনের অবস্থা:' },
  'detail.will_apply': { en: 'Will Apply', hi: 'आवेदन करूंगा', bn: 'আবেদন করব' },
  'detail.skipping': { en: 'Skipping', hi: 'छोड़ रहे हैं', bn: 'বাদ দিচ্ছি' },
  'detail.free_offline_kit': { en: 'Free offline kit. No uploaded files included.', hi: 'मुफ़्त ऑफ़लाइन किट। कोई अपलोड की गई फ़ाइल शामिल नहीं।', bn: 'বিনামূল্যে অফলাইন কিট। কোনো আপলোড করা ফাইল নেই।' },

  // Profile Page (6-Step Detailed Profile)
  'profile.title': { en: 'My Student Profile', hi: 'मेरी छात्र प्रोफाइल', bn: 'আমার শিক্ষার্থী প্রোফাইল' },
  'profile.autosaved': { en: 'Autosaved', hi: 'स्वतः सहेजा गया', bn: 'স্বয়ংক্রিয়ভাবে সংরক্ষিত' },
  'profile.subtitle': {
    en: 'Fill these 6 short sections to evaluate your match with all 103 schemes.',
    hi: 'सभी 103 योजनाओं में अपनी पात्रता जांचने के लिए इन 6 छोटे अनुभागों को भरें।',
    bn: 'সব 103টি প্রকল্পে আপনার যোগ্যতা যাচাই করতে এই 6টি সংক্ষিপ্ত অংশ পূরণ করুন।'
  },
  'profile.clear_data': { en: 'Clear my data', hi: 'मेरा डेटा मिटाएं', bn: 'আমার তথ্য মুছুন' },
  'profile.completion': { en: 'Profile Completion:', hi: 'प्रोफाइल पूर्णता:', bn: 'প্রোফাইল সম্পূর্ণতা:' },
  'profile.step_of': { en: 'Step {step} of {total}', hi: 'चरण {step} / {total}', bn: 'ধাপ {step} / {total}' },
  'profile.sections': { en: 'Profile Sections', hi: 'प्रोफाइल अनुभाग', bn: 'প্রোফাইল বিভাগসমূহ' },
  'profile.s0_title': { en: 'Personal', hi: 'व्यक्तिगत', bn: 'ব্যক্তিগত' },
  'profile.s0_sub': { en: 'Name & Contact', hi: 'नाम व संपर्क', bn: 'নাম ও যোগাযোগ' },
  'profile.s1_title': { en: 'Education', hi: 'शिक्षा', bn: 'শিক্ষা' },
  'profile.s1_sub': { en: 'Degree & Marks', hi: 'डिग्री व अंक', bn: 'ডিগ্রি ও নম্বর' },
  'profile.s2_title': { en: 'Domicile', hi: 'निवास', bn: 'আবাসস্থল' },
  'profile.s2_sub': { en: 'State & WB Residency', hi: 'राज्य व WB निवास', bn: 'রাজ্য ও WB বাসিন্দা' },
  'profile.s3_title': { en: 'Family Income', hi: 'पारिवारिक आय', bn: 'পারিবারিক আয়' },
  'profile.s3_sub': { en: 'Annual Household Income', hi: 'वार्षिक घरेलू आय', bn: 'বার্ষিক পারিবারিক আয়' },
  'profile.s4_title': { en: 'Category', hi: 'श्रेणी', bn: 'শ্রেণি' },
  'profile.s4_sub': { en: 'Social Category & Quota', hi: 'सामाजिक श्रेणी व कोटा', bn: 'সামাজিক শ্রেণি ও কোটা' },
  'profile.s5_title': { en: 'Special Criteria', hi: 'विशेष मानदंड', bn: 'বিশেষ শর্ত' },
  'profile.s5_sub': { en: 'Disability, Girl Child, etc.', hi: 'दिव्यांगता, एकल कन्या आदि', bn: 'প্রতিবন্ধকতা, একমাত্র কন্যা ইত্যাদি' },
  'profile.personal_head': { en: 'Personal Details', hi: 'व्यक्तिगत विवरण', bn: 'ব্যক্তিগত তথ্য' },
  'profile.personal_desc': {
    en: 'Required for checking name match with official documents and gender-based schemes.',
    hi: 'आधिकारिक दस्तावेज़ों से नाम मिलान और महिला-विशेष योजनाओं की जांच के लिए आवश्यक।',
    bn: 'সরকারি নথির সাথে নাম মেলানো ও ছাত্রী-ভিত্তিক প্রকল্প যাচাইয়ের জন্য প্রয়োজনীয়।'
  },
  'profile.name_class10': { en: 'Full Name (as per Class 10 Certificate) *', hi: 'पूरा नाम (कक्षा 10 प्रमाणपत्र अनुसार) *', bn: 'পুরো নাম (মাধ্যমিক শংসাপত্র অনুযায়ী) *' },
  'profile.mobile_aadhaar': { en: 'Mobile Number (Aadhaar linked)', hi: 'मोबाइल नंबर (Aadhaar से जुड़ा)', bn: 'মোবাইল নম্বর (Aadhaar সংযুক্ত)' },
  'profile.mobile_10digit': { en: '10-digit mobile number', hi: '10-अंकीय मोबाइल नंबर', bn: '10-অঙ্কের মোবাইল নম্বর' },
  'profile.email_optional': { en: 'Email Address (Optional)', hi: 'ईमेल पता (वैकल्पिक)', bn: 'ইমেল ঠিকানা (ঐচ্ছিক)' },
  'profile.edu_head': { en: 'Current Education & Academic Scores', hi: 'वर्तमान शिक्षा और शैक्षणिक अंक', bn: 'বর্তমান শিক্ষা ও নম্বর' },
  'profile.edu_desc': {
    en: 'Marks cutoffs are strictly checked by schemes like SVMCM (60%), PM-USP (80%), and Kotak Kanya (85%).',
    hi: 'SVMCM (60%), PM-USP (80%), और Kotak Kanya (85%) जैसी योजनाओं में अंकों की सीमा सख्ती से जांची जाती है।',
    bn: 'SVMCM (60%), PM-USP (80%), ও Kotak Kanya (85%)-এর মতো প্রকল্পে নম্বরের সীমা কঠোরভাবে যাচাই করা হয়।'
  },
  'profile.study_level': { en: 'Current Study Level *', hi: 'वर्तमान अध्ययन स्तर *', bn: 'বর্তমান পড়াশোনার স্তর *' },
  'profile.course_name': { en: 'Degree / Course Name', hi: 'डिग्री / पाठ्यक्रम का नाम', bn: 'ডিগ্রি / কোর্সের নাম' },
  'profile.college_name': { en: 'School / College / University Name', hi: 'स्कूल / कॉलेज / विश्वविद्यालय का नाम', bn: 'স্কুল / কলেজ / বিশ্ববিদ্যালয়ের নাম' },
  'profile.class10_pct': { en: 'Class 10 (Madhyamik) Aggregate %', hi: 'कक्षा 10 (Madhyamik) कुल %', bn: 'Class 10 (Madhyamik) মোট %' },
  'profile.class12_pct': { en: 'Class 12 (Higher Secondary) Aggregate %', hi: 'कक्षा 12 (उच्च माध्यमिक) कुल %', bn: 'Class 12 (উচ্চ মাধ্যমিক) মোট %' },
  'profile.cgpa_marks': {
    en: 'Latest Graduation / Semester CGPA or Percentage (for UG/PG renewal/fellowship)',
    hi: 'नवीनतम स्नातक / सेमेस्टर CGPA या प्रतिशत (UG/PG नवीनीकरण/फेलोशिप हेतु)',
    bn: 'সর্বশেষ স্নাতক / সেমিস্টার CGPA বা শতাংশ (UG/PG নবায়ন/ফেলোশিপের জন্য)'
  },
  'profile.domicile_head': { en: 'State Domicile & Residency', hi: 'राज्य निवास और अधिवास', bn: 'রাজ্যের আবাসস্থল ও স্থায়ীত্ব' },
  'profile.domicile_desc': {
    en: 'West Bengal schemes (SVMCM, Kanyashree, Aikyashree, Oasis) require permanent residency in WB.',
    hi: 'पश्चिम बंगाल की योजनाओं (SVMCM, Kanyashree, Aikyashree, Oasis) के लिए WB का स्थायी निवास आवश्यक है।',
    bn: 'পশ্চিমবঙ্গের প্রকল্পগুলোর (SVMCM, Kanyashree, Aikyashree, Oasis) জন্য WB-এর স্থায়ী বাসিন্দা হওয়া আবশ্যক।'
  },
  'profile.wb_question': {
    en: 'Are you a permanent resident / domicile of West Bengal? *',
    hi: 'क्या आप पश्चिम बंगाल के स्थायी निवासी / मूल निवासी हैं? *',
    bn: 'আপনি কি পশ্চিমবঙ্গের স্থায়ী বাসিন্দা? *'
  },
  'profile.wb_req_note': {
    en: 'Required for SVMCM, Kanyashree (K1/K2/K3), Oasis, Aikyashree, and WB Free-ship.',
    hi: 'SVMCM, Kanyashree (K1/K2/K3), Oasis, Aikyashree, और WB Free-ship के लिए आवश्यक।',
    bn: 'SVMCM, Kanyashree (K1/K2/K3), Oasis, Aikyashree, ও WB Free-ship-এর জন্য আবশ্যক।'
  },
  'profile.wb_yes': { en: '✓ Yes, I am a WB Domicile', hi: '✓ हाँ, मैं WB का मूल निवासी हूँ', bn: '✓ হ্যাঁ, আমি WB-এর স্থায়ী বাসিন্দা' },
  'profile.wb_no': { en: 'No, Other State Domicile', hi: 'नहीं, अन्य राज्य का निवासी', bn: 'না, অন্য রাজ্যের বাসিন্দা' },
  'profile.state_perm': { en: 'State of Permanent Domicile', hi: 'स्थायी निवास का राज्य', bn: 'স্থায়ী আবাসিক রাজ্য' },
  'profile.income_head': { en: 'Annual Family Income', hi: 'वार्षिक पारिवारिक आय', bn: 'বার্ষিক পারিবারিক আয়' },
  'profile.income_desc': {
    en: 'Almost all merit-cum-means scholarships have a strict family income ceiling.',
    hi: 'लगभग सभी योग्यता-सह-साधन छात्रवृत्तियों में पारिवारिक आय की सख्त सीमा होती है।',
    bn: 'প্রায় সব মেধা-ও-আর্থিক ভিত্তিক বৃত্তিতে পারিবারিক আয়ের কঠোর সীমা থাকে।'
  },
  'profile.income_exact': { en: 'Exact Annual Family Income (in INR) *', hi: 'सटीक वार्षिक पारिवारिक आय (INR में) *', bn: 'সঠিক বার্ষিক পারিবারিক আয় (INR-এ) *' },
  'profile.income_sdo_note': {
    en: 'Must match the figure printed on your official SDO/BDO Income Certificate.',
    hi: 'यह आपके आधिकारिक SDO/BDO आय प्रमाणपत्र पर दर्ज राशि से मेल खाना चाहिए।',
    bn: 'আপনার অফিসিয়াল SDO/BDO আয়ের শংসাপত্রে উল্লিখিত পরিমাণের সাথে মিল থাকতে হবে।'
  },
  'profile.income_quick': { en: 'Quick Select Income Range:', hi: 'आय सीमा त्वरित चुनें:', bn: 'আয়ের সীমা দ্রুত বেছে নিন:' },
  'profile.inc_1L': { en: 'Below ₹1,00,000 / year', hi: '₹1,00,000 / वर्ष से कम', bn: '₹1,00,000 / বছরের নিচে' },
  'profile.inc_1L_note': { en: 'Eligible for Oasis OBC & all schemes', hi: 'Oasis OBC व सभी योजनाओं के लिए पात्र', bn: 'Oasis OBC ও সব প্রকল্পের জন্য যোগ্য' },
  'profile.inc_2L': { en: '₹1 Lakh to ₹2 Lakhs', hi: '₹1 लाख से ₹2 लाख', bn: '₹1 লক্ষ থেকে ₹2 লক্ষ' },
  'profile.inc_2L_note': { en: 'Eligible for Aikyashree & SVMCM', hi: 'Aikyashree और SVMCM के लिए पात्र', bn: 'Aikyashree ও SVMCM-এর জন্য যোগ্য' },
  'profile.inc_2.5L': { en: '₹2 Lakhs to ₹2.5 Lakhs', hi: '₹2 लाख से ₹2.5 लाख', bn: '₹2 লক্ষ থেকে ₹2.5 লক্ষ' },
  'profile.inc_2.5L_note': { en: 'Standard SVMCM & NSP ceiling', hi: 'मानक SVMCM और NSP सीमा', bn: 'আদর্শ SVMCM ও NSP সীমা' },
  'profile.inc_4.5L': { en: '₹2.5 Lakhs to ₹4.5 Lakhs', hi: '₹2.5 लाख से ₹4.5 लाख', bn: '₹2.5 লক্ষ থেকে ₹4.5 লক্ষ' },
  'profile.inc_4.5L_note': { en: 'Eligible for PM-USP & corporate aid', hi: 'PM-USP और कॉर्पोरेट सहायता के लिए पात्र', bn: 'PM-USP ও কর্পোরেট সহায়তার জন্য যোগ্য' },
  'profile.inc_6L': { en: '₹4.5 Lakhs to ₹6.0 Lakhs', hi: '₹4.5 लाख से ₹6.0 लाख', bn: '₹4.5 লক্ষ থেকে ₹6.0 লক্ষ' },
  'profile.inc_6L_note': { en: 'Eligible for Kotak Kanya & HDFC', hi: 'Kotak Kanya और HDFC के लिए पात्र', bn: 'Kotak Kanya ও HDFC-এর জন্য যোগ্য' },
  'profile.inc_8L': { en: '₹6.0 Lakhs to ₹8.0 Lakhs', hi: '₹6.0 लाख से ₹8.0 लाख', bn: '₹6.0 লক্ষ থেকে ₹8.0 লক্ষ' },
  'profile.inc_8L_note': { en: 'AICTE Pragati & Central Top Class ceiling', hi: 'AICTE Pragati व केंद्रीय Top Class सीमा', bn: 'AICTE Pragati ও কেন্দ্রীয় Top Class সীমা' },
  'profile.cat_head': { en: 'Social & Reservation Category', hi: 'सामाजिक और आरक्षण श्रेणी', bn: 'সামাজিক ও সংরক্ষণ শ্রেণি' },
  'profile.cat_desc': {
    en: 'National Scholarship Portal (NSP), Oasis, and Aikyashree run distinct funding portals by category.',
    hi: 'NSP, Oasis, और Aikyashree श्रेणी के अनुसार अलग-अलग छात्रवृत्ति पोर्टल संचालित करते हैं।',
    bn: 'NSP, Oasis, ও Aikyashree শ্রেণি অনুযায়ী পৃথক বৃত্তি পোর্টাল পরিচালনা করে।'
  },
  'profile.cat_gen_desc': { en: 'Eligible for SVMCM, Reliance, Tata, PM-USP, etc.', hi: 'SVMCM, Reliance, Tata, PM-USP आदि के लिए पात्र।', bn: 'SVMCM, Reliance, Tata, PM-USP ইত্যাদির জন্য যোগ্য।' },
  'profile.cat_sc_desc': { en: 'OASIS SC, NSP Post-Matric SC, Top Class Education SC', hi: 'OASIS SC, NSP Post-Matric SC, Top Class Education SC', bn: 'OASIS SC, NSP Post-Matric SC, Top Class Education SC' },
  'profile.cat_st_desc': { en: 'OASIS ST, National Fellowship ST, Top Class ST', hi: 'OASIS ST, National Fellowship ST, Top Class ST', bn: 'OASIS ST, National Fellowship ST, Top Class ST' },
  'profile.cat_obc_desc': { en: 'OASIS OBC, PM YASASVI, NFOBC Fellowships', hi: 'OASIS OBC, PM YASASVI, NFOBC Fellowships', bn: 'OASIS OBC, PM YASASVI, NFOBC Fellowships' },
  'profile.cat_min_label': {
    en: 'Notified Minorities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)',
    hi: 'अधिसूचित अल्पसंख्यक (मुस्लिम, ईसाई, सिख, बौद्ध, जैन, पारसी)',
    bn: 'বিজ্ঞপ্তিকৃত সংখ্যালঘু (মুসলিম, খ্রিস্টান, শিখ, বৌদ্ধ, জৈন, পারসি)'
  },
  'profile.cat_min_desc': { en: 'Aikyashree Post-Matric & MCM, Begum Hazrat Mahal', hi: 'Aikyashree Post-Matric & MCM, Begum Hazrat Mahal', bn: 'Aikyashree Post-Matric & MCM, Begum Hazrat Mahal' },
  'profile.cat_ews_desc': { en: 'Qualifies under general merit-cum-means programs', hi: 'सामान्य योग्यता-सह-साधन कार्यक्रमों के अंतर्गत पात्र', bn: 'সাধারণ মেধা-ও-আর্থিক প্রকল্পের আওতায় যোগ্য' },
  'profile.cat_ebc_label': { en: 'Economically Backward Classes (EBC)', hi: 'आर्थिक रूप से पिछड़ा वर्ग (EBC)', bn: 'অর্থনৈতিকভাবে অনগ্রসর শ্রেণি (EBC)' },
  'profile.cat_ebc_desc': { en: 'PM YASASVI and allied central schemes', hi: 'PM YASASVI और संबद्ध केंद्रीय योजनाएं', bn: 'PM YASASVI ও সংশ্লিষ্ট কেন্দ্রীয় প্রকল্প' },
  'profile.cat_dnt_label': { en: 'De-Notified / Nomadic Tribes (DNT)', hi: 'विमुक्त / घुमंतू जनजाति (DNT)', bn: 'বিমুক্ত / যাযাবর উপজাতি (DNT)' },
  'profile.cat_dnt_desc': { en: 'National Overseas Scheme, PM YASASVI', hi: 'National Overseas Scheme, PM YASASVI', bn: 'National Overseas Scheme, PM YASASVI' },
  'profile.special_head': { en: 'Special Eligibility Flags', hi: 'विशेष पात्रता विवरण', bn: 'বিশেষ যোগ্যতার তথ্য' },
  'profile.special_desc': {
    en: 'All optional. Check any that apply to you. Notice why each is asked below.',
    hi: 'सभी वैकल्पिक हैं। जो आप पर लागू हों उन्हें चुनें। नीचे देखें कि प्रत्येक क्यों पूछा जाता है।',
    bn: 'সবগুলোই ঐচ্ছিক। আপনার ক্ষেত্রে প্রযোজ্যগুলো নির্বাচন করুন। কেন প্রতিটি জিজ্ঞাসা করা হয়েছে তা নিচে দেখুন।'
  },
  'profile.why_ask': { en: 'Why we ask:', hi: 'हम क्यों पूछते हैं:', bn: 'কেন জিজ্ঞাসা করা হয়:' },
  'profile.sp_kanyashree': {
    en: 'West Bengal Kanyashree Beneficiary (K1 / K2 recipient)',
    hi: 'पश्चिम बंगाल Kanyashree लाभार्थी (K1 / K2 प्राप्तकर्ता)',
    bn: 'পশ্চিমবঙ্গ Kanyashree উপভোক্তা (K1 / K2 প্রাপক)'
  },
  'profile.sp_kanyashree_why': {
    en: "West Bengal Kanyashree K3 PG scheme offers ₹2,500/month for Master's studies with NO family income bar for past Kanyashree girls.",
    hi: 'पश्चिम बंगाल Kanyashree K3 PG योजना मास्टर्स की पढ़ाई के लिए ₹2,500/माह देती है और पूर्व Kanyashree छात्राओं के लिए कोई आय सीमा नहीं है।',
    bn: 'পশ্চিমবঙ্গ Kanyashree K3 PG প্রকল্পে স্নাতকোত্তর পড়াশোনার জন্য ₹2,500/মাস দেওয়া হয় এবং পূর্বের Kanyashree ছাত্রীদের জন্য কোনো আয়ের সীমা নেই।'
  },
  'profile.sp_pwd': {
    en: 'Person with Benchmark Disability (PwD ≥ 40%)',
    hi: 'बेंचमार्क दिव्यांगजन (PwD ≥ 40%)',
    bn: 'বিশেষভাবে সক্ষম ব্যক্তি (PwD ≥ 40%)'
  },
  'profile.sp_pwd_why': {
    en: 'Unlocks AICTE Saksham (₹50,000/yr), DEPwD Top Class Scholarship, and National Fellowship for PwD with relaxed score criteria.',
    hi: 'AICTE Saksham (₹50,000/वर्ष), DEPwD Top Class और PwD राष्ट्रीय फेलोशिप जैसी योजनाएं अनलॉक करता है।',
    bn: 'AICTE Saksham (₹50,000/বছর), DEPwD Top Class ও PwD জাতীয় ফেলোশিপ আনলক করে।'
  },
  'profile.sp_sgc': {
    en: 'Single Girl Child (Only daughter in family)',
    hi: 'इकलौती कन्या संतान (परिवार में एकमात्र बेटी)',
    bn: 'একমাত্র কন্যা সন্তান (পরিবারে একমাত্র মেয়ে)'
  },
  'profile.sp_sgc_why': {
    en: 'UGC Indira Gandhi Post-Graduate Single Girl Child scheme awards ₹36,200/year, and Savitribai Phule Fellowship supports Ph.D.',
    hi: 'UGC Indira Gandhi PG Single Girl Child योजना ₹36,200/वर्ष देती है और Savitribai Phule Fellowship Ph.D. का समर्थन करती है।',
    bn: 'UGC Indira Gandhi PG Single Girl Child প্রকল্প ₹36,200/বছর দেয় এবং Savitribai Phule Fellowship Ph.D.-তে সহায়তা করে।'
  },
  'profile.sp_orphan': {
    en: 'Orphan / Lost Parents (including Covid-19)',
    hi: 'अनाथ / माता-पिता को खोया (Covid-19 सहित)',
    bn: 'অনাথ / পিতামাতা হারা (Covid-19 সহ)'
  },
  'profile.sp_orphan_why': {
    en: 'AICTE Swanath scheme (₹50,000/yr) and PM CARES for Children provide full institutional waivers.',
    hi: 'AICTE Swanath योजना (₹50,000/वर्ष) और PM CARES for Children पूर्ण शैक्षणिक सहायता प्रदान करते हैं।',
    bn: 'AICTE Swanath প্রকল্প (₹50,000/বছর) এবং PM CARES for Children সম্পূর্ণ প্রাতিষ্ঠানিক সহায়তা প্রদান করে।'
  },
  'profile.sp_armed': {
    en: 'Dependent Ward of Armed Forces / CAPF / Police Martyr',
    hi: 'सशस्त्र बल / CAPF / पुलिस शहीद के आश्रित',
    bn: 'সশস্ত্র বাহিনী / CAPF / পুলিশ শহিদের নির্ভরশীল সন্তান'
  },
  'profile.sp_armed_why': {
    en: "Unlocks Prime Minister's Scholarship Scheme (WARB MHA) providing up to ₹3,000/month.",
    hi: 'Prime Minister Scholarship Scheme (WARB MHA) अनलॉक करता है जिसमें ₹3,000/माह तक मिलते हैं।',
    bn: 'Prime Minister Scholarship Scheme (WARB MHA) আনলক করে যাতে মাসে ₹3,000 পর্যন্ত পাওয়া যায়।'
  },
  'profile.sp_sports': {
    en: 'State / National Medalist Sportsperson',
    hi: 'राज्य / राष्ट्रीय पदक विजेता खिलाड़ी',
    bn: 'রাজ্য / জাতীয় পদকজয়ী ক্রীড়াবিদ'
  },
  'profile.sp_sports_why': {
    en: 'Matches Sports Authority of India (SAI) national scholarship and Khelo India Talent Development Grants.',
    hi: 'Sports Authority of India (SAI) राष्ट्रीय छात्रवृत्ति और Khelo India अनुदान से मिलान करता है।',
    bn: 'Sports Authority of India (SAI) জাতীয় বৃত্তি ও Khelo India অনুদানের সাথে মিলে যায়।'
  },
  'profile.next_step_btn': { en: 'Next: {title}', hi: 'आगे: {title}', bn: 'পরবর্তী: {title}' },
  'profile.view_matched': { en: 'View My Matched Scholarships', hi: 'मेरी उपयुक्त छात्रवृत्तियां देखें', bn: 'আমার উপযুক্ত বৃত্তিগুলো দেখুন' },
  'profile.wipe_title': { en: 'Wipe all student account data?', hi: 'क्या सारा छात्र खाता डेटा मिटा दें?', bn: 'সব শিক্ষার্থীর তথ্য মুছে ফেলবেন?' },
  'profile.wipe_desc': {
    en: 'This will permanently delete your stored profile, document checklist status, and bookmarks from your account in Firestore. You will start with a fresh blank state.',
    hi: 'यह Firestore में आपकी प्रोफाइल, दस्तावेज़ चेकलिस्ट स्थिति और बुकमार्क को स्थायी रूप से हटा देगा। आप बिल्कुल नए सिरे से शुरुआत करेंगे।',
    bn: 'এটি Firestore থেকে আপনার প্রোফাইল, নথির চেকলিস্ট এবং বুকমার্ক স্থায়ীভাবে মুছে ফেলবে। আপনাকে আবার নতুন করে শুরু করতে হবে।'
  },
  'profile.wipe_confirm': { en: 'Yes, Wipe Data', hi: 'हाँ, डेटा मिटाएं', bn: 'হ্যাঁ, তথ্য মুছুন' },

  // Documents Vault Page
  'docs.title': { en: 'Document Vault & Readiness Checklist', hi: 'दस्तावेज़ वॉल्ट व तैयारी चेकलिस्ट', bn: 'নথিপত্র ভল্ট ও প্রস্তুতি চেকলিস্ট' },
  'docs.subtitle': {
    en: 'Verify and organize all certificates required for Indian government and private scholarships.',
    hi: 'भारतीय सरकारी और निजी छात्रवृत्तियों के लिए आवश्यक सभी प्रमाणपत्रों को सत्यापित और व्यवस्थित करें।',
    bn: 'ভারতীয় সরকারি ও বেসরকারি বৃত্তির জন্য প্রয়োজনীয় সব শংসাপত্র যাচাই ও গুছিয়ে রাখুন।'
  },
  'docs.readiness': { en: 'Overall Document Readiness:', hi: 'कुल दस्तावेज़ तैयारी:', bn: 'সামগ্রিক নথিপত্র প্রস্তুতি:' },
  'docs.ready_of': { en: '{ready} of {total} ready', hi: '{total} में से {ready} तैयार', bn: '{total}টির মধ্যে {ready}টি প্রস্তুত' },
  'docs.ready': { en: 'Ready', hi: 'तैयार', bn: 'প্রস্তুত' },
  'docs.pending': { en: 'Pending', hi: 'बाकी', bn: 'বাকি' },
  'docs.all': { en: 'All', hi: 'सभी', bn: 'সব' },
  'docs.crucial_title': { en: 'Crucial Rule for Indian Scholarship Applicants', hi: 'भारतीय छात्रवृत्ति आवेदकों के लिए महत्वपूर्ण नियम', bn: 'ভারতীয় বৃত্তি আবেদনকারীদের জন্য গুরুত্বপূর্ণ নিয়ম' },
  'docs.crucial_body': {
    en: 'Family Income Certificates usually need to be issued within the last 6 months by an authorized officer (SDO, BDO, Jt. BDO, or Executive Officer). Old certificates or notary affidavits are frequently rejected by Swami Vivekananda (SVMCM), NSP, and Oasis scrutiny teams.',
    hi: 'पारिवारिक आय प्रमाणपत्र आमतौर पर पिछले 6 महीनों के भीतर सक्षम अधिकारी (SDO, BDO, Jt. BDO या कार्यपालक अधिकारी) द्वारा जारी होना चाहिए। पुराने प्रमाणपत्र या नोटरी हलफनामे Swami Vivekananda (SVMCM), NSP और Oasis द्वारा अक्सर अस्वीकार कर दिए जाते हैं।',
    bn: 'পারিবারিক আয়ের শংসাপত্র সাধারণত গত 6 মাসের মধ্যে অনুমোদিত আধিকারিক (SDO, BDO, Jt. BDO বা এগজিকিউটিভ অফিসার) কর্তৃক ইস্যু হতে হয়। পুরনো শংসাপত্র বা নোটারি হলফনামা Swami Vivekananda (SVMCM), NSP এবং Oasis যাচাইয়ে প্রায়ই বাতিল হয়।'
  },
  'docs.view_preview': { en: 'View Local Preview', hi: 'लोकल प्रीव्यू देखें', bn: 'লোকাল প্রিভিউ দেখুন' },
  'docs.remove_preview': { en: 'Remove local preview', hi: 'लोकल प्रीव्यू हटाएं', bn: 'লোকাল প্রিভিউ সরান' },
  'docs.test_preview': { en: 'Optional image test (Local preview)', hi: 'वैकल्पिक छवि जांच (लोकल प्रीव्यू)', bn: 'ঐচ্ছিক ছবি পরীক্ষা (লোকাল প্রিভিউ)' },
  'docs.preview_footer': {
    en: 'In-memory browser preview only. Never saved to storage or uploaded.',
    hi: 'केवल ब्राउज़र मेमोरी में प्रीव्यू। कभी भी सर्वर या स्टोरेज पर अपलोड नहीं होता।',
    bn: 'শুধুমাত্র ব্রাউজার মেমোরিতে প্রিভিউ। কখনোই স্টোরেজে সংরক্ষিত বা আপলোড হয় না।'
  },

  // 12 Standard Documents Localized
  'doc.passport-photo.name': { en: 'Passport Size Photograph', hi: 'पासपोर्ट साइज फोटो', bn: 'পাসপোর্ট সাইজের ছবি' },
  'doc.passport-photo.desc': {
    en: 'Recent clear colored photograph with white or neutral background (under 100KB for official portals).',
    hi: 'सफेद या हल्के बैकग्राउंड के साथ हालिया स्पष्ट रंगीन फोटो (आधिकारिक पोर्टल हेतु 100KB से कम)।',
    bn: 'সাদা বা হালকা ব্যাকগ্রাউন্ড সহ সাম্প্রতিক স্পষ্ট রঙিন ছবি (অফিসিয়াল পোর্টালের জন্য 100KB-এর নিচে)।'
  },
  'doc.id-proof.name': { en: 'Government ID Proof (Aadhaar / Voter ID)', hi: 'सरकारी पहचान पत्र (Aadhaar / Voter ID)', bn: 'সরকারি পরিচয়পত্র (Aadhaar / Voter ID)' },
  'doc.id-proof.desc': {
    en: 'Valid national ID proof. Aadhaar must ideally be linked to your primary mobile number for DBT scholarship disbursal.',
    hi: 'मान्य राष्ट्रीय पहचान पत्र। DBT छात्रवृत्ति भुगतान के लिए Aadhaar आपके मोबाइल नंबर से जुड़ा होना चाहिए।',
    bn: 'বৈধ জাতীয় পরিচয়পত্র। DBT বৃত্তি পাওয়ার জন্য Aadhaar আপনার প্রধান মোবাইল নম্বরের সাথে যুক্ত থাকা উচিত।'
  },
  'doc.id-proof.warn': {
    en: 'Ensure your name and date of birth match your matriculation marksheet exactly.',
    hi: 'सुनिश्चित करें कि आपका नाम और जन्मतिथि कक्षा 10 की अंकतालिका से बिल्कुल मेल खाते हों।',
    bn: 'নিশ্চিত করুন যে আপনার নাম ও জন্মতারিখ মাধ্যমিক মার্কশিটের সাথে হুবহু মিলছে।'
  },
  'doc.class-10-marksheet.name': { en: 'Class 10 (Madhyamik / Secondary) Marksheet', hi: 'कक्षा 10 (Madhyamik / माध्यमिक) अंकतालिका', bn: 'Class 10 (Madhyamik) মার্কশিট' },
  'doc.class-10-marksheet.desc': {
    en: 'Board examination marksheet. Serves as primary verification for age and foundation grade.',
    hi: 'बोर्ड परीक्षा की अंकतालिका। यह आयु और बुनियादी अंकों के सत्यापन का मुख्य प्रमाण है।',
    bn: 'বোর্ড পরীক্ষার মার্কশিট। বয়স ও প্রাথমিক নম্বরের প্রধান প্রমাণ হিসেবে ব্যবহৃত হয়।'
  },
  'doc.class-12-marksheet.name': { en: 'Class 12 (Higher Secondary) Marksheet', hi: 'कक्षा 12 (उच्च माध्यमिक) अंकतालिका', bn: 'Class 12 (উচ্চ মাধ্যমিক) মার্কশিট' },
  'doc.class-12-marksheet.desc': {
    en: 'Higher secondary marksheet indicating stream, subject breakdown, and overall percentage.',
    hi: 'संकाय, विषयवार अंक और कुल प्रतिशत दर्शाने वाली उच्च माध्यमिक अंकतालिका।',
    bn: 'বিভাগ, বিষয়ভিত্তিক নম্বর ও মোট শতাংশ উল্লেখিত উচ্চ মাধ্যমিক মার্কশিট।'
  },
  'doc.latest-marksheet.name': { en: 'Latest Semester / Graduation Marksheet', hi: 'नवीनतम सेमेस्टर / स्नातक अंकतालिका', bn: 'সর্বশেষ সেমিস্টার / স্নাতক মার্কশিট' },
  'doc.latest-marksheet.desc': {
    en: 'Previous semester or degree certificate (for UG continuing years, PG, and Fellowship schemes).',
    hi: 'पिछले सेमेस्टर या डिग्री का प्रमाणपत्र (UG नवीनीकरण, PG और फेलोशिप योजनाओं के लिए)।',
    bn: 'পূর্ববর্তী সেমিস্টার বা ডিগ্রি শংসাপত্র (UG নবায়ন, PG ও ফেলোশিপ প্রকল্পের জন্য)।'
  },
  'doc.bonafide-cert.name': { en: 'Admission / Bonafide Certificate', hi: 'प्रवेश / बोनाफाइड प्रमाणपत्र', bn: 'ভর্তি / বোনাফাইড শংসাপত্র' },
  'doc.bonafide-cert.desc': {
    en: 'Current institution enrollment proof or verified bonafide certificate issued by your college principal or registrar.',
    hi: 'वर्तमान संस्थान में नामांकन प्रमाण या प्राचार्य/रजिस्ट्रार द्वारा जारी सत्यापित बोनाफाइड प्रमाणपत्र।',
    bn: 'বর্তমান প্রতিষ্ঠানে ভর্তির প্রমাণ অথবা অধ্যক্ষ/রেজিস্ট্রার প্রদত্ত যাচাইকৃত বোনাফাইড শংসাপত্র।'
  },
  'doc.fee-receipt.name': { en: 'Current Academic Year Fee Receipt', hi: 'वर्तमान शैक्षणिक वर्ष की शुल्क रसीद', bn: 'বর্তমান শিক্ষাবর্ষের ফি রসিদ' },
  'doc.fee-receipt.desc': {
    en: 'Official fee payment voucher displaying tuition, lab, and institutional charges breakdown.',
    hi: 'ट्यूशन, लैब और संस्थान शुल्क के विवरण वाली आधिकारिक शुल्क भुगतान रसीद।',
    bn: 'টিউশন, ল্যাব ও প্রাতিষ্ঠানিক ফি-এর বিবরণসহ সরকারি ফি প্রদানের রসিদ।'
  },
  'doc.income-cert.name': { en: 'Family Income Certificate', hi: 'पारिवारिक आय प्रमाणपत्र', bn: 'পারিবারিক আয়ের শংসাপত্র' },
  'doc.income-cert.desc': {
    en: 'Official income proof issued by authorized competent authority (SDO / BDO / Jt. BDO / Tahsildar / Executive Officer).',
    hi: 'सक्षम प्राधिकारी (SDO / BDO / Jt. BDO / तहसीलदार / कार्यपालक अधिकारी) द्वारा जारी आधिकारिक आय प्रमाणपत्र।',
    bn: 'অনুমোদিত আধিকারিক (SDO / BDO / Jt. BDO / তহসিলদার / এগজিকিউটিভ অফিসার) প্রদত্ত আয়ের শংসাপত্র।'
  },
  'doc.income-cert.warn': {
    en: 'CRITICAL: Most schemes (SVMCM, NSP, Oasis) require an income certificate issued within the last 6 months.',
    hi: 'महत्वपूर्ण: अधिकांश योजनाओं (SVMCM, NSP, Oasis) में पिछले 6 महीनों के भीतर जारी आय प्रमाणपत्र आवश्यक होता है।',
    bn: 'জরুরি: অধিকাংশ প্রকল্পে (SVMCM, NSP, Oasis) গত 6 মাসের মধ্যে ইস্যু করা আয়ের শংসাপত্র প্রয়োজন হয়।'
  },
  'doc.domicile-cert.name': { en: 'Domicile / Residential Certificate', hi: 'मूल निवास / आवासीय प्रमाणपत्र', bn: 'ডোমিসাইল / আবাসিক শংসাপত্র' },
  'doc.domicile-cert.desc': {
    en: 'Proof of continuous residence issued by local authority, Pradhan, Ward Councilor, SDO, or District Magistrate.',
    hi: 'स्थानीय प्राधिकारी, प्रधान, वार्ड पार्षद, SDO या जिलाधिकारी द्वारा जारी स्थायी निवास प्रमाण।',
    bn: 'স্থানীয় কর্তৃপক্ষ, প্রধান, ওয়ার্ড কাউন্সিলর, SDO বা জেলাশাসক প্রদত্ত স্থায়ী বসবাসের প্রমাণ।'
  },
  'doc.domicile-cert.warn': {
    en: 'Mandatory for state-specific schemes including West Bengal SVMCM, Kanyashree, Aikyashree, and Oasis.',
    hi: 'पश्चिम बंगाल SVMCM, Kanyashree, Aikyashree और Oasis जैसी राज्य योजनाओं के लिए अनिवार्य।',
    bn: 'পশ্চিমবঙ্গের SVMCM, Kanyashree, Aikyashree এবং Oasis-এর মতো রাজ্য প্রকল্পের জন্য বাধ্যতামূলক।'
  },
  'doc.caste-cert.name': { en: 'Caste / Category Certificate (SC / ST / OBC / EWS)', hi: 'जाति / श्रेणी प्रमाणपत्र (SC / ST / OBC / EWS)', bn: 'জাতি / শ্রেণি শংসাপত্র (SC / ST / OBC / EWS)' },
  'doc.caste-cert.desc': {
    en: "Digital certificate issued in the student's own name by Sub-Divisional Officer / District Welfare Officer.",
    hi: 'उप-विभागीय अधिकारी / जिला कल्याण अधिकारी द्वारा छात्र के स्वयं के नाम पर जारी डिजिटल प्रमाणपत्र।',
    bn: 'মহকুমা শাসক / জেলা কল্যাণ আধিকারিক কর্তৃক শিক্ষার্থীর নিজের নামে ইস্যু করা ডিজিটাল শংসাপত্র।'
  },
  'doc.caste-cert.warn': {
    en: "Certificates in parents' name are rejected by NSP and Oasis. It must be in the student's name.",
    hi: 'माता-पिता के नाम वाला प्रमाणपत्र NSP और Oasis द्वारा अस्वीकार कर दिया जाता है। यह छात्र के नाम होना चाहिए।',
    bn: 'অভিভাবকের নামের শংসাপত্র NSP ও Oasis-এ বাতিল হয়। এটি অবশ্যই শিক্ষার্থীর নিজের নামে হতে হবে।'
  },
  'doc.disability-cert.name': { en: 'Disability Certificate (UDID Card)', hi: 'दिव्यांगता प्रमाणपत्र (UDID कार्ड)', bn: 'প্রতিবন্ধকতা শংসাপত্র (UDID কার্ড)' },
  'doc.disability-cert.desc': {
    en: 'Swavlamban UDID card or government hospital medical board certificate proving 40%+ permanent benchmark disability.',
    hi: '40% या अधिक स्थायी दिव्यांगता सिद्ध करने वाला Swavlamban UDID कार्ड या सरकारी अस्पताल मेडिकल बोर्ड प्रमाणपत्र।',
    bn: '40%+ স্থায়ী প্রতিবন্ধকতা প্রমাণকারী Swavlamban UDID কার্ড বা সরকারি হাসপাতালের মেডিকেল বোর্ডের শংসাপত্র।'
  },
  'doc.bank-passbook.name': { en: 'Bank Passbook Front Page or Cancelled Cheque', hi: 'बैंक पासबुक का प्रथम पृष्ठ या रद्द चेक', bn: 'ব্যাংক পাসবুকের প্রথম পাতা বা বাতিল চেক' },
  'doc.bank-passbook.desc': {
    en: "Displays clear Account Number, IFSC code, and Branch. Must be in student's own single name and seeded with NPCI/Aadhaar.",
    hi: 'खाता संख्या, IFSC कोड और शाखा स्पष्ट दिखनी चाहिए। खाता छात्र के स्वयं के एकल नाम पर व NPCI/Aadhaar से जुड़ा हो।',
    bn: 'অ্যাকাউন্ট নম্বর, IFSC কোড ও শাখা স্পষ্ট থাকতে হবে। শিক্ষার্থীর নিজস্ব একক নামে এবং NPCI/Aadhaar সিডেড হতে হবে।'
  },
  'doc.bank-passbook.warn': {
    en: 'Avoid joint accounts with parents. Ensure DBT (Direct Benefit Transfer) is active on your bank branch.',
    hi: 'माता-पिता के साथ संयुक्त खाते से बचें। सुनिश्चित करें कि आपके खाते में DBT सक्रिय है।',
    bn: 'অভিভাবকের সাথে যৌথ অ্যাকাউন্ট এড়িয়ে চলুন। নিশ্চিত করুন আপনার অ্যাকাউন্টে DBT চালু আছে।'
  },

  // Saved & Application Tracker Page
  'saved.title': { en: 'Application Tracker & Saved Schemes', hi: 'आवेदन ट्रैकर व सहेजी गई योजनाएं', bn: 'আবেদন ট্র্যাকার ও সংরক্ষিত প্রকল্প' },
  'saved.subtitle': {
    en: 'Track your progress across 5 stages, set reminders, manage required documents, and store official registration notes.',
    hi: '5 चरणों में अपनी प्रगति ट्रैक करें, रिमाइंडर देखें, आवश्यक दस्तावेज़ प्रबंधित करें और आधिकारिक पंजीकरण नोट्स सहेजें।',
    bn: '5টি ধাপে আপনার অগ্রগতি ট্র্যাক করুন, রিমাইন্ডার দেখুন, প্রয়োজনীয় নথি পরিচালনা করুন এবং অফিসিয়াল রেজিস্ট্রেশন নোট সংরক্ষণ করুন।'
  },
  'saved.urgent_alert': {
    en: 'In-App Deadline Alert: {count} Saved Scheme(s) Closing Soon!',
    hi: 'अंतिम तिथि चेतावनी: {count} सहेजी गई योजनाएं जल्द समाप्त हो रही हैं!',
    bn: 'শেষ তারিখের সতর্কতা: {count}টি সংরক্ষিত প্রকল্প শীঘ্রই বন্ধ হচ্ছে!'
  },
  'saved.closes_today': { en: 'Closes Today!', hi: 'आज समाप्त!', bn: 'আজই শেষ!' },
  'saved.one_day_left': { en: '1 Day Left', hi: '1 दिन शेष', bn: '1 দিন বাকি' },
  'saved.days_left': { en: '{days} Days Left', hi: '{days} दिन शेष', bn: '{days} দিন বাকি' },
  'saved.apply_now': { en: 'Apply now', hi: 'अभी आवेदन करें', bn: 'এখনই আবেদন করুন' },
  'saved.none_yet': { en: 'No Saved Scholarships Yet', hi: 'अभी कोई छात्रवृत्ति सहेजी नहीं गई है', bn: 'এখনও কোনো বৃত্তি সংরক্ষণ করা হয়নি' },
  'saved.no_schemes': { en: 'No Schemes in This Application Stage', hi: 'इस चरण में कोई योजना नहीं है', bn: 'এই ধাপে কোনো প্রকল্প নেই' },
  'saved.no_saved_desc': {
    en: 'While browsing scholarships, click the bookmark icon to add them to your Application Tracker. You can mark them as In Progress, Applied, Awarded, or Rejected.',
    hi: 'छात्रवृत्तियां देखते समय बुकमार्क आइकन दबाकर उन्हें अपने आवेदन ट्रैकर में जोड़ें। आप इन्हें प्रक्रिया जारी, आवेदन किया, स्वीकृत या अस्वीकृत के रूप में चिह्नित कर सकते हैं।',
    bn: 'বৃত্তি দেখার সময় বুকমার্ক আইকনে ক্লিক করে আবেদন ট্র্যাকারে যোগ করুন। আপনি এগুলোকে চলমান, আবেদন করা হয়েছে, মঞ্জুর বা প্রত্যাখ্যাত হিসেবে চিহ্নিত করতে পারেন।'
  },
  'saved.explore_dir': { en: 'Explore Scholarships Directory', hi: 'छात्रवृत्ति डायरेक्टरी देखें', bn: 'বৃত্তি ডিরেক্টরি দেখুন' },
  'saved.remove_saved': { en: 'Remove from saved', hi: 'सहेजी सूची से हटाएं', bn: 'সংরক্ষিত তালিকা থেকে সরান' },
  'saved.app_stage': { en: 'Application Stage:', hi: 'आवेदन चरण:', bn: 'আবেদনের ধাপ:' },
  'saved.applied_date': { en: 'Date Applied on Official Portal:', hi: 'आधिकारिक पोर्टल पर आवेदन की तिथि:', bn: 'অফিসিয়াল পোর্টালে আবেদনের তারিখ:' },
  'saved.doc_checklist': { en: 'Document Checklist', hi: 'दस्तावेज़ चेकलिस्ट', bn: 'নথিপত্র চেকলিস্ট' },
  'saved.hide_docs': { en: 'Hide Documents', hi: 'दस्तावेज़ छिपाएं', bn: 'নথি লুকান' },
  'saved.view_docs': { en: 'View Required Documents', hi: 'आवश्यक दस्तावेज़ देखें', bn: 'প্রয়োজনীয় নথি দেখুন' },
  'saved.tick_docs': {
    en: 'Tick off documents you have prepared and verified for this scheme:',
    hi: 'इस योजना के लिए तैयार व सत्यापित किए गए दस्तावेज़ों पर टिक लगाएं:',
    bn: 'এই প্রকল্পের জন্য প্রস্তুত ও যাচাইকৃত নথিগুলোতে টিক দিন:'
  },
  'saved.notes_label': { en: 'Application Reference & Notes', hi: 'आवेदन संदर्भ व नोट्स', bn: 'আবেদন রেফারেন্স ও নোট' },
  'saved.edit_notes': { en: 'Edit Notes', hi: 'नोट्स संपादित करें', bn: 'নোট সম্পাদনা করুন' },
  'saved.add_notes': { en: '+ Add Notes (ID / Roll No / Center)', hi: '+ नोट्स जोड़ें (आवेदन आईडी / विवरण)', bn: '+ নোট যোগ করুন (আইডি / রোল নম্বর)' },
  'saved.notes_placeholder': {
    en: 'e.g. Application ID: NSP2026IN9876, submitted online, hard copies submitted to College Nodal Officer...',
    hi: 'उदा. आवेदन आईडी: NSP2026IN9876, ऑनलाइन जमा किया, कॉलेज नोडल अधिकारी को प्रति दी...',
    bn: 'যেমন: অ্যাপ্লিকেশন আইডি: NSP2026IN9876, অনলাইনে জমা দেওয়া হয়েছে, কলেজের নোডাল অফিসারের কাছে হার্ড কপি জমা...'
  },
  'saved.no_notes': {
    en: 'No notes added yet. Click "+ Add Notes" to record your application registration ID, portal credentials hint, or nodal officer verification date.',
    hi: 'अभी कोई नोट नहीं जोड़ा गया। अपनी आवेदन पंजीकरण आईडी या सत्यापन तिथि दर्ज करने के लिए "+ नोट्स जोड़ें" पर क्लिक करें।',
    bn: 'এখনও কোনো নোট যোগ করা হয়নি। আপনার অ্যাপ্লিকেশন আইডি বা ভেরিফিকেশন তারিখ লিখে রাখতে "+ নোট যোগ করুন"-এ ক্লিক করুন।'
  },
  'saved.saved_on': { en: 'Saved on: {date}', hi: 'सहेजा गया: {date}', bn: 'সংরক্ষিত: {date}' },

  // Settings Page
  'settings.title': { en: 'Account Settings', hi: 'खाता सेटिंग्स', bn: 'অ্যাকাউন্ট সেটিংস' },
  'settings.subtitle': {
    en: 'Manage your student identity, language preferences, notification alerts, and data privacy rights.',
    hi: 'अपनी छात्र पहचान, भाषा प्राथमिकता, सूचना अलर्ट और डेटा गोपनीयता अधिकार प्रबंधित करें।',
    bn: 'আপনার শিক্ষার্থী পরিচয়, ভাষার পছন্দ, বিজ্ঞপ্তি এবং ডেটা গোপনীয়তা অধিকার পরিচালনা করুন।'
  },
  'settings.saved_toast': { en: 'Settings Saved', hi: 'सेटिंग्स सुरक्षित की गईं', bn: 'সেটিংস সংরক্ষিত হয়েছে' },
  'settings.identity': { en: 'Student Identity', hi: 'छात्र पहचान', bn: 'শিক্ষার্থী পরিচয়' },
  'settings.complete_profile': { en: 'Complete Profile', hi: 'पूर्ण प्रोफाइल', bn: 'সম্পূর্ণ প্রোফাইল' },
  'settings.onboarding_step': { en: 'Onboarding Step {step}/4', hi: 'ऑनबोर्डिंग चरण {step}/4', bn: 'অনবোর্ডিং ধাপ {step}/4' },
  'settings.not_recorded': { en: 'Not recorded', hi: 'दर्ज नहीं है', bn: 'নথিভুক্ত নয়' },
  'settings.not_provided': { en: 'Not provided', hi: 'दर्ज नहीं', bn: 'প্রদত্ত নয়' },
  'settings.verified': { en: 'Verified', hi: 'सत्यापित', bn: 'যাচাইকৃত' },
  'settings.unverified': { en: 'Unverified', hi: 'असत्यापित', bn: 'অযাচাইকৃত' },
  'settings.email_address': { en: 'Email Address', hi: 'ईमेल पता', bn: 'ইমেল ঠিকানা' },
  'settings.linked_mobile': { en: 'Linked Mobile Number', hi: 'लिंक्ड मोबाइल नंबर', bn: 'সংযুক্ত মোবাইল নম্বর' },
  'settings.dob': { en: 'Date of Birth', hi: 'जन्मतिथि', bn: 'জন্মতারিখ' },
  'settings.domicile_state': { en: 'State of Domicile', hi: 'मूल निवास राज्य', bn: 'আবাসিক রাজ্য' },
  'settings.modify_prompt': {
    en: 'Need to modify your background, category, or academic marks?',
    hi: 'क्या आप अपनी पृष्ठभूमि, श्रेणी या शैक्षणिक अंक बदलना चाहते हैं?',
    bn: 'আপনার পটভূমি, শ্রেণি বা শিক্ষাগত নম্বর পরিবর্তন করতে চান?'
  },
  'settings.edit_matching_profile': { en: 'Edit Matching Profile →', hi: 'मिलान प्रोफाइल संपादित करें →', bn: 'ম্যাচিং প্রোফাইল সম্পাদনা করুন →' },
  'settings.language_pref': { en: 'Language Preference', hi: 'भाषा प्राथमिकता', bn: 'ভাষার পছন্দ' },
  'settings.language_desc': {
    en: 'Choose your preferred display language for the Yogya portal (English, Hindi, or Bangla).',
    hi: 'Yogya पोर्टल के लिए अपनी पसंदीदा भाषा चुनें (English, हिंदी, या বাংলা)।',
    bn: 'Yogya পোর্টালের জন্য আপনার পছন্দের ভাষা বেছে নিন (English, हिंदी, বা বাংলা)।'
  },
  'settings.appearance': { en: 'Appearance & Theme', hi: 'रंगरूप व थीम', bn: 'চেহারা ও থিম' },
  'settings.dark_mode': { en: 'Dark Mode', hi: 'डार्क मोड', bn: 'ডার্ক মোড' },
  'settings.dark_mode_desc': {
    en: 'Switch between light and high-contrast dark visual mode.',
    hi: 'लाइट और हाई-कंट्रास्ट डार्क मोड के बीच स्विच करें।',
    bn: 'লাইট ও হাই-কনট্রাস্ট ডার্ক মোডের মধ্যে পরিবর্তন করুন।'
  },
  'settings.dark_active': { en: 'Dark Mode Active', hi: 'डार्क मोड सक्रिय', bn: 'ডার্ক মোড সক্রিয়' },
  'settings.light_active': { en: 'Light Mode Active', hi: 'लाइट मोड सक्रिय', bn: 'লাইট মোড সক্রিয়' },
  'settings.deadline_alerts': { en: 'In-App Deadline Alerts', hi: 'इन-ऐप अंतिम तिथि सूचनाएं', bn: 'ইন-অ্যাপ শেষ তারিখের সতর্কতা' },
  'settings.urgent_reminders': { en: '15-Day Urgent Deadline Reminders', hi: '15-दिवसीय त्वरित अंतिम तिथि रिमाइंडर', bn: '15-দিনের জরুরি শেষ তারিখের রিমাইন্ডার' },
  'settings.urgent_reminders_desc': {
    en: 'Display prominent countdown alerts on the dashboard and saved page for scholarships closing soon.',
    hi: 'जल्द समाप्त होने वाली छात्रवृत्तियों के लिए डैशबोर्ड और सहेजे गए पृष्ठ पर प्रमुख काउंटडाउन चेतावनी दिखाएं।',
    bn: 'শীঘ্রই শেষ হতে চলা বৃত্তিগুলোর জন্য ড্যাশবোর্ড ও সংরক্ষিত পাতায় স্পষ্ট কাউন্টডাউন সতর্কতা দেখান।'
  },
  'settings.privacy_dpdp': { en: 'Privacy Compliance (India DPDP Act 2023)', hi: 'गोपनीयता अनुपालन (भारत DPDP अधिनियम 2023)', bn: 'গোপনীয়তা সম্মতি (ভারত DPDP আইন 2023)' },
  'settings.zero_aadhaar': { en: 'Strict Zero Aadhaar / Bank Document Storage', hi: 'शून्य Aadhaar / बैंक दस्तावेज़ संग्रहण नीति', bn: 'শূন্য Aadhaar / ব্যাংক নথি সংরক্ষণ নীতি' },
  'settings.dpdp_desc': {
    en: 'Yogya strictly operates as a non-commercial matching tool under the Digital Personal Data Protection Act, 2023. We never store Aadhaar numbers, caste certificate PDFs, or bank account credentials.',
    hi: 'Yogya डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के अंतर्गत एक गैर-व्यावसायिक मिलान उपकरण के रूप में कार्य करता है। हम कभी भी Aadhaar संख्या, जाति प्रमाणपत्र PDF या बैंक विवरण संग्रहीत नहीं करते।',
    bn: 'Yogya ডিজিটাল পার্সোনাল ডেটা প্রোটেকশন আইন, 2023-এর অধীনে একটি অ-বাণিজ্যিক ম্যাচিং টুল হিসেবে কাজ করে। আমরা কখনোই Aadhaar নম্বর, জাতি শংসাপত্রের PDF বা ব্যাংক অ্যাকাউন্টের তথ্য সংরক্ষণ করি না।'
  },
  'settings.danger_zone': { en: 'Danger Zone: Right to Erasure', hi: 'खतरा क्षेत्र: डेटा मिटाने का अधिकार', bn: 'বিপজ্জনক অঞ্চল: তথ্য মুছে ফেলার অধিকার' },
  'settings.delete_account': { en: 'Delete My Account and Personal Data', hi: 'मेरा खाता और व्यक्तिगत डेटा हटाएं', bn: 'আমার অ্যাকাউন্ট ও ব্যক্তিগত তথ্য মুছুন' },
  'settings.delete_account_desc': {
    en: 'Permanently deletes your Firestore document at users/uid and your Firebase Authentication record. This cannot be undone.',
    hi: 'Firestore में आपका दस्तावेज़ और Firebase प्रमाणीकरण रिकॉर्ड स्थायी रूप से हटा देता है। इसे वापस नहीं लाया जा सकता।',
    bn: 'Firestore থেকে আপনার নথি ও Firebase অথেনটিকেশন রেকর্ড স্থায়ীভাবে মুছে ফেলে। এটি আর ফেরত আনা যাবে না।'
  },
  'settings.delete_btn': { en: 'Delete My Account', hi: 'मेरा खाता हटाएं', bn: 'আমার অ্যাকাউন্ট মুছুন' },
  'settings.delete_modal_title': { en: 'Permanently delete your account?', hi: 'क्या आप अपना खाता स्थायी रूप से हटाना चाहते हैं?', bn: 'স্থায়ীভাবে আপনার অ্যাকাউন্ট মুছে ফেলবেন?' },
  'settings.delete_modal_desc': {
    en: 'This will permanently erase your Firestore profile, your application notes, bookmarks, and delete your Firebase Authentication record.',
    hi: 'यह आपकी Firestore प्रोफाइल, आवेदन नोट्स, बुकमार्क और Firebase प्रमाणीकरण रिकॉर्ड को स्थायी रूप से मिटा देगा।',
    bn: 'এটি আপনার Firestore প্রোফাইল, আবেদন নোট, বুকমার্ক এবং Firebase অথেনটিকেশন রেকর্ড স্থায়ীভাবে মুছে ফেলবে।'
  },
  'settings.delete_confirm': { en: 'Yes, Delete Everything', hi: 'हाँ, सब कुछ हटाएं', bn: 'হ্যাঁ, সবকিছু মুছুন' },

  // Footer
  'footer.brand_tagline': {
    en: 'Find every scholarship you deserve.',
    hi: 'हर वह छात्रवृत्ति खोजें जिसके आप हकदार हैं।',
    bn: 'আপনার প্রাপ্য প্রতিটি বৃত্তি খুঁজুন।'
  },
  'footer.col_quick_links': { en: 'Quick links', hi: 'त्वरित लिंक', bn: 'দ্রুত লিঙ্ক' },
  'footer.col_resources': { en: 'Resources', hi: 'आधिकारिक संसाधन', bn: 'অফিসিয়াল পোর্টাল' },
  'footer.col_contact': { en: 'Contact', hi: 'संपर्क', bn: 'যোগাযোগ' },
  'footer.res_nsp': { en: 'National Scholarship Portal', hi: 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP)', bn: 'ন্যাশনাল স্কলারশিপ পোর্টাল (NSP)' },
  'footer.res_svmcm': { en: 'West Bengal SVMCM', hi: 'पश्चिम बंगाल SVMCM', bn: 'পশ্চিমবঙ্গ SVMCM' },
  'footer.res_oasis': { en: 'Oasis Scholarship', hi: 'Oasis छात्रवृत्ति', bn: 'Oasis বৃত্তি' },
  'footer.scam_warning': {
    en: 'Never pay anyone to get a scholarship.',
    hi: 'छात्रवृत्ति पाने के लिए कभी किसी को पैसे न दें।',
    bn: 'বৃত্তি পাওয়ার জন্য কখনোই কাউকে টাকা দেবেন না।'
  },
  'footer.verified_schemes': {
    en: '103+ Verified Schemes',
    hi: '103+ सत्यापित योजनाएं',
    bn: '103+ যাচাইকৃত প্রকল্প'
  },
  'footer.privacy': { en: 'Privacy Policy (DPDP Act)', hi: 'गोपनीयता नीति (DPDP अधिनियम)', bn: 'গোপনীয়তা নীতি (DPDP আইন)' },
  'footer.terms': { en: 'Terms', hi: 'शर्तें', bn: 'শর্তাবলি' },
  'footer.disclaimer': {
    en: 'Yogya is an independent guide. Eligibility is decided by the scholarship provider. Always apply on the official portal.',
    hi: 'Yogya एक स्वतंत्र मार्गदर्शक है। अंतिम पात्रता का निर्णय छात्रवृत्ति प्रदाता द्वारा किया जाता है। हमेशा आधिकारिक पोर्टल पर आवेदन करें।',
    bn: 'Yogya একটি স্বাধীন নির্দেশিকা। যোগ্যতা নির্ধারণ করে বৃত্তি প্রদানকারী সংস্থা। সর্বদা অফিসিয়াল পোর্টালে আবেদন করুন।'
  },

  // Matcher Dynamic Reasons & Messages
  'matcher.profile_incomplete_summary': {
    en: 'Complete your profile to see exact eligibility and calculate your match percentage.',
    hi: 'सटीक पात्रता देखने और मिलान प्रतिशत की गणना करने के लिए अपनी प्रोफाइल पूरी करें।',
    bn: 'সঠিক যোগ্যতা দেখতে এবং মিলের শতাংশ হিসাব করতে আপনার প্রোফাইল সম্পূর্ণ করুন।'
  },
  'matcher.missing_profile_details': { en: 'Profile details missing', hi: 'प्रोफाइल विवरण अधूरा है', bn: 'প্রোফাইলের তথ্য অনুপস্থিত' },
  'matcher.complete_profile_reason': {
    en: 'Complete your profile to run automatic eligibility checks.',
    hi: 'स्वतः पात्रता जांच चलाने के लिए अपनी प्रोफाइल पूरी करें।',
    bn: 'স্বয়ংক্রিয় যোগ্যতা যাচাই চালাতে আপনার প্রোফাইল সম্পূর্ণ করুন।'
  },
  'matcher.wb_met': { en: 'West Bengal resident/domicile requirement met.', hi: 'पश्चिम बंगाल मूल निवास की शर्त पूरी हुई।', bn: 'পশ্চিমবঙ্গের আবাসিক শর্ত পূরণ হয়েছে।' },
  'matcher.wb_failed': {
    en: 'Requires West Bengal domicile (your selected state is {state}).',
    hi: 'पश्चिम बंगाल मूल निवास आवश्यक है (आपका चयनित राज्य {state} है)।',
    bn: 'পশ্চিমবঙ্গের আবাসস্থল প্রয়োজন (আপনার নির্বাচিত রাজ্য {state})।'
  },
  'matcher.wb_missing': { en: 'West Bengal permanent residency', hi: 'पश्चिम बंगाल स्थायी निवास', bn: 'পশ্চিমবঙ্গের স্থায়ী বসবাস' },
  'matcher.outside_wb': { en: 'outside WB', hi: 'WB से बाहर', bn: 'WB-এর বাইরে' },
  'matcher.level_met': { en: 'Enrolled in eligible level ({level}).', hi: 'पात्र शिक्षा स्तर ({level}) में नामांकित।', bn: 'যোগ্য শিক্ষাস্তরে ({level}) নথিভুক্ত।' },
  'matcher.level_failed': {
    en: 'Available for {allowed} students (you are in {student}).',
    hi: 'केवल {allowed} छात्रों के लिए उपलब्ध (आप {student} में हैं)।',
    bn: 'শুধুমাত্র {allowed} শিক্ষার্থীদের জন্য (আপনি {student} স্তরে আছেন)।'
  },
  'matcher.level_missing_req': { en: 'Must be enrolled in {allowed}', hi: '{allowed} में नामांकन आवश्यक', bn: '{allowed}-এ নথিভুক্তি প্রয়োজন' },
  'matcher.level_not_specified': { en: 'Education level not specified', hi: 'शिक्षा स्तर दर्ज नहीं है', bn: 'শিক্ষার স্তর উল্লেখ নেই' },
  'matcher.gender_girls_met': { en: 'Eligible for girl students.', hi: 'छात्राओं के लिए पात्र।', bn: 'ছাত্রীদের জন্য যোগ্য।' },
  'matcher.gender_met': { en: 'Matches gender criteria ({allowed}).', hi: 'लिंग मानदंड ({allowed}) से मेल खाता है।', bn: 'লিঙ্গের শর্তের ({allowed}) সাথে মিলেছে।' },
  'matcher.gender_failed': {
    en: 'Scheme is exclusively reserved for {allowed} candidates.',
    hi: 'यह योजना केवल {allowed} आवेदकों के लिए आरक्षित है।',
    bn: 'প্রকল্পটি শুধুমাত্র {allowed} প্রার্থীদের জন্য সংরক্ষিত।'
  },
  'matcher.gender_missing_req': { en: 'Gender requirement: {allowed}', hi: 'लिंग आवश्यकता: {allowed}', bn: 'লিঙ্গের শর্ত: {allowed}' },
  'matcher.gender_not_specified': { en: 'Gender not specified in profile', hi: 'प्रोफाइल में लिंग दर्ज नहीं है', bn: 'প্রোফাইলে লিঙ্গ উল্লেখ নেই' },
  'matcher.cat_met': { en: 'Category ({category}) qualifies under scheme quota.', hi: 'श्रेणी ({category}) योजना कोटा के अंतर्गत पात्र है।', bn: 'শ্রেণি ({category}) প্রকল্পের কোটার আওতায় যোগ্য।' },
  'matcher.cat_failed': {
    en: 'Restricted to {allowed} applicants (your category is {category}).',
    hi: 'केवल {allowed} आवेदकों तक सीमित (आपकी श्रेणी {category} है)।',
    bn: 'শুধুমাত্র {allowed} আবেদনকারীদের জন্য সীমাবদ্ধ (আপনার শ্রেণি {category})।'
  },
  'matcher.cat_missing_req': { en: 'Category must be {allowed}', hi: 'श्रेणी {allowed} होनी चाहिए', bn: 'শ্রেণি {allowed} হতে হবে' },
  'matcher.cat_not_selected': { en: 'Category not selected', hi: 'श्रेणी चुनी नहीं गई', bn: 'শ্রেণি নির্বাচিত হয়নি' },
  'matcher.income_met': {
    en: 'Income ₹{income} is within ₹{max} limit.',
    hi: 'आय ₹{income}, ₹{max} की सीमा के भीतर है।',
    bn: 'আয় ₹{income}, ₹{max} সীমার মধ্যে রয়েছে।'
  },
  'matcher.income_failed': {
    en: 'Family income of ₹{income} exceeds the ₹{max} ceiling.',
    hi: '₹{income} की पारिवारिक आय ₹{max} की अधिकतम सीमा से अधिक है।',
    bn: '₹{income} পারিবারিক আয় ₹{max} সর্বোচ্চ সীমা অতিক্রম করেছে।'
  },
  'matcher.income_missing_req': { en: 'Family income must be under ₹{max}', hi: 'पारिवारिक आय ₹{max} से कम होनी चाहिए', bn: 'পারিবারিক আয় ₹{max}-এর নিচে হতে হবে' },
  'matcher.income_not_entered': { en: 'Annual family income not entered', hi: 'वार्षिक पारिवारिक आय दर्ज नहीं है', bn: 'বার্ষিক পারিবারিক আয় দেওয়া হয়নি' },
  'matcher.m10_met': { en: 'Class 10 score ({score}%) meets required {req}%.', hi: 'कक्षा 10 के अंक ({score}%) आवश्यक {req}% को पूरा करते हैं।', bn: 'Class 10-এর নম্বর ({score}%) প্রয়োজনীয় {req}% পূরণ করেছে।' },
  'matcher.m10_failed': { en: 'Class 10 score ({score}%) is below required {req}%.', hi: 'कक्षा 10 के अंक ({score}%) आवश्यक {req}% से कम हैं।', bn: 'Class 10-এর নম্বর ({score}%) প্রয়োজনীয় {req}%-এর চেয়ে কম।' },
  'matcher.m10_missing_req': { en: 'Requires {req}% in Class 10', hi: 'कक्षा 10 में {req}% आवश्यक', bn: 'Class 10-এ {req}% প্রয়োজন' },
  'matcher.m10_needed': { en: 'Class 10 marksheet score needed (min {req}%)', hi: 'कक्षा 10 के अंक आवश्यक (न्यूनतम {req}%)', bn: 'Class 10-এর মার্কশিট নম্বর প্রয়োজন (ন্যূনতম {req}%)' },
  'matcher.m12_met': { en: 'Class 12 score ({score}%) satisfies {req}% threshold.', hi: 'कक्षा 12 के अंक ({score}%) {req}% मानदंड को पूरा करते हैं।', bn: 'Class 12-এর নম্বর ({score}%) {req}% শর্ত পূরণ করেছে।' },
  'matcher.m12_failed': { en: 'Class 12 score ({score}%) is below minimum {req}%.', hi: 'कक्षा 12 के अंक ({score}%) न्यूनतम {req}% से कम हैं।', bn: 'Class 12-এর নম্বর ({score}%) ন্যূনতম {req}%-এর চেয়ে কম।' },
  'matcher.m12_missing_req': { en: 'Requires {req}% in Class 12', hi: 'कक्षा 12 में {req}% आवश्यक', bn: 'Class 12-এ {req}% প্রয়োজন' },
  'matcher.m12_needed': { en: 'Class 12 marksheet score needed (min {req}%)', hi: 'कक्षा 12 के अंक आवश्यक (न्यूनतम {req}%)', bn: 'Class 12-এর মার্কশিট নম্বর প্রয়োজন (ন্যূনতম {req}%)' },
  'matcher.cgpa_met': { en: 'CGPA ({score}) meets required {req}.', hi: 'CGPA ({score}) आवश्यक {req} को पूरा करता है।', bn: 'CGPA ({score}) প্রয়োজনীয় {req} পূরণ করেছে।' },
  'matcher.cgpa_failed': { en: 'CGPA ({score}) is below required {req}.', hi: 'CGPA ({score}) आवश्यक {req} से कम है।', bn: 'CGPA ({score}) প্রয়োজনীয় {req}-এর চেয়ে কম।' },
  'matcher.cgpa_missing_req': { en: 'Requires {req} CGPA', hi: '{req} CGPA आवश्यक', bn: '{req} CGPA প্রয়োজন' },
  'matcher.cgpa_needed': { en: 'Qualifying degree CGPA needed (min {req})', hi: 'पात्रता डिग्री CGPA आवश्यक (न्यूनतम {req})', bn: 'যোগ্যতা ডিগ্রি CGPA প্রয়োজন (ন্যূনতম {req})' },
  'matcher.pwd_met': { en: 'Meets benchmark disability (PwD) criterion.', hi: 'बेंचमार्क दिव्यांगता (PwD) मानदंड पूरा होता है।', bn: 'বেঞ্চমার্ক প্রতিবন্ধকতা (PwD) শর্ত পূরণ হয়েছে।' },
  'matcher.pwd_failed': { en: 'Reserved for students with benchmark disability (40%+).', hi: 'बेंचमार्क दिव्यांग (40%+) छात्रों के लिए आरक्षित।', bn: 'বেঞ্চমার্ক প্রতিবন্ধী (40%+) শিক্ষার্থীদের জন্য সংরক্ষিত।' },
  'matcher.pwd_missing_req': { en: 'Benchmark disability certificate (UDID)', hi: 'बेंचमार्क दिव्यांगता प्रमाणपत्र (UDID)', bn: 'প্রতিবন্ধকতা শংসাপত্র (UDID)' },
  'matcher.sgc_met': { en: 'Meets single girl child requirement.', hi: 'इकलौती कन्या संतान की शर्त पूरी होती है।', bn: 'একমাত্র কন্যা সন্তানের শর্ত পূরণ হয়েছে।' },
  'matcher.sgc_failed': { en: 'Exclusively for single girl child in family.', hi: 'केवल परिवार की इकलौती कन्या संतान के लिए।', bn: 'শুধুমাত্র পরিবারের একমাত্র কন্যা সন্তানের জন্য।' },
  'matcher.sgc_missing_req': { en: 'Single girl child affidavit', hi: 'इकलौती कन्या शपथ पत्र', bn: 'একমাত্র কন্যা হলফনামা' },
  'matcher.kanya_met': { en: 'Registered West Bengal Kanyashree beneficiary.', hi: 'पंजीकृत पश्चिम बंगाल Kanyashree लाभार्थी।', bn: 'নিবন্ধিত পশ্চিমবঙ্গ Kanyashree উপভোক্তা।' },
  'matcher.kanya_failed': { en: 'Requires prior registration as a West Bengal Kanyashree beneficiary.', hi: 'पश्चिम बंगाल Kanyashree लाभार्थी के रूप में पूर्व पंजीकरण आवश्यक है।', bn: 'পশ্চিমবঙ্গ Kanyashree উপভোক্তা হিসেবে পূর্ব নিবন্ধন প্রয়োজন।' },
  'matcher.kanya_missing_req': { en: 'Prior Kanyashree registration', hi: 'पूर्व Kanyashree पंजीकरण', bn: 'পূর্ববর্তী Kanyashree নিবন্ধন' },
  'matcher.orphan_met': { en: 'Meets orphan / child-in-need criterion.', hi: 'अनाथ / जरूरतमंद बाल मानदंड पूरा होता है।', bn: 'অনাথ / সহায়তাপ্রার্থী শিশুর শর্ত পূরণ হয়েছে।' },
  'matcher.orphan_failed': { en: 'Reserved for orphans or children who lost both parents.', hi: 'अनाथ या माता-पिता दोनों को खोने वाले बच्चों के लिए आरक्षित।', bn: 'অনাথ বা পিতামাতা উভয়কে হারানো শিশুদের জন্য সংরক্ষিত।' },
  'matcher.orphan_missing_req': { en: 'Orphan status verification', hi: 'अनाथ स्थिति सत्यापन', bn: 'অনাথ অবস্থান যাচাই' },
  'matcher.armed_met': { en: 'Ward of Armed Forces / Central Armed Police / martyr personnel.', hi: 'सशस्त्र बल / केंद्रीय पुलिस / शहीद कर्मी के आश्रित।', bn: 'সশস্ত্র বাহিনী / কেন্দ্রীয় পুলিশ / শহিদ কর্মীর সন্তান।' },
  'matcher.armed_failed': { en: 'Reserved for dependent wards of Armed Forces / Police personnel.', hi: 'सशस्त्र बल / पुलिस कर्मियों के आश्रित बच्चों के लिए आरक्षित।', bn: 'সশস্ত্র বাহিনী / পুলিশ কর্মীদের নির্ভরশীল সন্তানদের জন্য সংরক্ষিত।' },
  'matcher.armed_missing_req': { en: 'Ex-servicemen / martyr dependent card', hi: 'पूर्व सैनिक / शहीद आश्रित कार्ड', bn: 'প্রাক্তন সৈনিক / শহিদ নির্ভরশীল কার্ড' },
  'matcher.sports_met': { en: 'Registered competitive medal-winning sportsperson.', hi: 'पंजीकृत पदक-विजेता प्रतियोगी खिलाड़ी।', bn: 'নিবন্ধিত পদকজয়ী প্রতিযোগিতামূলক ক্রীড়াবিদ।' },
  'matcher.sports_failed': { en: 'Reserved for competitive medal-winning sportspersons.', hi: 'प्रतियोगी पदक-विजेता खिलाड़ियों के लिए आरक्षित।', bn: 'প্রতিযোগিতামূলক পদকজয়ী ক্রীড়াবিদদের জন্য সংরক্ষিত।' },
  'matcher.sports_missing_req': { en: 'State or national sports achievement certificate', hi: 'राज्य या राष्ट्रीय खेल उपलब्धि प्रमाणपत्र', bn: 'রাজ্য বা জাতীয় ক্রীড়া কৃতিত্বের শংসাপত্র' },
  'matcher.close_match': { en: 'Close match ({pct}%): {reason}', hi: 'नजदीकी मिलान ({pct}%): {reason}', bn: 'কাছাকাছি মিল ({pct}%): {reason}' },
  'matcher.not_satisfied': { en: 'Does not satisfy strict eligibility conditions.', hi: 'कठोर पात्रता शर्तें पूरी नहीं होती हैं।', bn: 'কঠোর যোগ্যতার শর্তাবলি পূরণ হয়নি।' },
  'matcher.general_criteria': {
    en: 'General eligibility criteria. Confirm course stream and institution accreditation on official portal.',
    hi: 'सामान्य पात्रता शर्तें। आधिकारिक पोर्टल पर पाठ्यक्रम और संस्थान की मान्यता की पुष्टि करें।',
    bn: 'সাধারণ যোগ্যতার শর্ত। অফিসিয়াল পোর্টালে কোর্স ও প্রতিষ্ঠানের অনুমোদন যাচাই করুন।'
  },
  'matcher.all_criteria_met': {
    en: 'You meet all specified eligibility criteria for this scheme.',
    hi: 'आप इस योजना के सभी निर्धारित पात्रता मानदंडों को पूरा करते हैं।',
    bn: 'আপনি এই প্রকল্পের সমস্ত নির্দিষ্ট যোগ্যতার শর্ত পূরণ করেন।'
  },

  // Privacy Policy & Terms Pages
  'legal.back_home': { en: 'Back to Home', hi: 'होम पर वापस जाएं', bn: 'হোমে ফিরে যান' },
  'privacy.badge': { en: 'India DPDP Act 2023 Compliant', hi: 'भारत DPDP अधिनियम 2023 अनुरूप', bn: 'ভারত DPDP আইন 2023 অনুযায়ী' },
  'privacy.title': { en: 'Privacy Policy', hi: 'गोपनीयता नीति', bn: 'গোপনীয়তা নীতি' },
  'privacy.effective': { en: 'Effective Date: November 2024 • Version 2.4', hi: 'प्रभावी तिथि: नवंबर 2024 • संस्करण 2.4', bn: 'কার্যকর তারিখ: নভেম্বর 2024 • সংস্করণ 2.4' },
  'privacy.s1_h': { en: '1. Introduction & Scope', hi: '1. परिचय एवं कार्यक्षेत्र', bn: '1. ভূমিকা ও পরিধি' },
  'privacy.s1_p': {
    en: 'Yogya ("we", "us", or "our") is an independent student scholarship discovery platform designed for Indian students. We operate in strict compliance with the Digital Personal Data Protection (DPDP) Act, 2023 of the Republic of India. This Privacy Policy outlines how your personal data is collected, processed, and protected.',
    hi: 'Yogya भारतीय छात्रों के लिए बनाया गया एक स्वतंत्र छात्रवृत्ति खोज मंच है। हम भारत गणराज्य के डिजिटल व्यक्तिगत डेटा संरक्षण (DPDP) अधिनियम, 2023 के पूर्ण अनुपालन में कार्य करते हैं। यह नीति बताती है कि आपका व्यक्तिगत डेटा कैसे एकत्र, संसाधित और सुरक्षित किया जाता है।',
    bn: 'Yogya ভারতীয় শিক্ষার্থীদের জন্য নির্মিত একটি স্বাধীন বৃত্তি অনুসন্ধান প্ল্যাটফর্ম। আমরা ভারত প্রজাতন্ত্রের ডিজিটাল পার্সোনাল ডেটা প্রোটেকশন (DPDP) আইন, 2023 সম্পূর্ণরূপে মেনে কাজ করি। এই গোপনীয়তা নীতিতে কীভাবে আপনার ব্যক্তিগত তথ্য সংগ্রহ, প্রক্রিয়াকরণ ও সুরক্ষিত রাখা হয় তা বর্ণনা করা হয়েছে।'
  },
  'privacy.s2_h': { en: '2. Data We Collect & Purpose Limitation', hi: '2. हम कौन-सा डेटा एकत्र करते हैं और उद्देश्य सीमा', bn: '2. আমরা যে তথ্য সংগ্রহ করি ও উদ্দেশ্যের সীমা' },
  'privacy.s2_p': {
    en: 'Under the principle of data minimization (Section 6, DPDP Act 2023), we only collect the minimum details necessary to match your eligibility with public scholarship rules:',
    hi: 'डेटा न्यूनीकरण के सिद्धांत (धारा 6, DPDP अधिनियम 2023) के अंतर्गत हम केवल वही न्यूनतम विवरण एकत्र करते हैं जो सार्वजनिक छात्रवृत्ति नियमों से आपकी पात्रता मिलाने के लिए आवश्यक हैं:',
    bn: 'তথ্য ন্যূনতমকরণের নীতি (ধারা 6, DPDP আইন 2023) অনুযায়ী আমরা কেবল সেই ন্যূনতম তথ্য সংগ্রহ করি যা সরকারি বৃত্তির নিয়মের সাথে আপনার যোগ্যতা মেলানোর জন্য প্রয়োজন:'
  },
  'privacy.s2_li1': {
    en: "Identity & Contact: Full Name, Father's Name, Verified Email, and 10-digit Indian Mobile Number.",
    hi: 'पहचान व संपर्क: पूरा नाम, पिता का नाम, सत्यापित ईमेल और 10-अंकीय भारतीय मोबाइल नंबर।',
    bn: 'পরিচয় ও যোগাযোগ: পুরো নাম, পিতার নাম, যাচাইকৃত ইমেল ও 10-অঙ্কের ভারতীয় মোবাইল নম্বর।'
  },
  'privacy.s2_li2': {
    en: 'Demographics: Date of Birth, Gender, State of Permanent Domicile, and Social Category (General/OBC/SC/ST/EWS).',
    hi: 'जनसांख्यिकी: जन्मतिथि, लिंग, स्थायी निवास राज्य और सामाजिक श्रेणी (General/OBC/SC/ST/EWS)।',
    bn: 'জনসংখ্যাগত তথ্য: জন্মতারিখ, লিঙ্গ, স্থায়ী আবাসিক রাজ্য ও সামাজিক শ্রেণি (General/OBC/SC/ST/EWS)।'
  },
  'privacy.s2_li3': {
    en: 'Socio-Economic & Academic: Household annual income range, current academic level, institution name, course, and qualifying marks.',
    hi: 'आर्थिक व शैक्षणिक: वार्षिक पारिवारिक आय सीमा, वर्तमान शिक्षा स्तर, संस्थान का नाम, पाठ्यक्रम और प्राप्तांक।',
    bn: 'আর্থিক ও শিক্ষাগত: বার্ষিক পারিবারিক আয়ের সীমা, বর্তমান শিক্ষার স্তর, প্রতিষ্ঠানের নাম, কোর্স ও প্রাপ্ত নম্বর।'
  },
  'privacy.never_h': { en: 'Strict Security Safeguard: What We NEVER Store', hi: 'कठोर सुरक्षा नियम: हम कभी क्या संग्रहीत नहीं करते', bn: 'কঠোর নিরাপত্তা সুরক্ষা: আমরা কখনোই যা সংরক্ষণ করি না' },
  'privacy.never_p': {
    en: 'In strict observance of UIDAI regulations and data security standards: We NEVER collect, store, or transmit your 12-digit Aadhaar number, passwords in plaintext, or bank account credentials on any server. Document checklists and document previews are handled strictly within your local browser memory and are never uploaded to any remote storage.',
    hi: 'UIDAI नियमों और डेटा सुरक्षा मानकों के तहत: हम कभी भी आपका 12-अंकीय Aadhaar नंबर, सादा पासवर्ड या बैंक खाता विवरण किसी सर्वर पर संग्रहीत या प्रसारित नहीं करते। दस्तावेज़ चेकलिस्ट और प्रीव्यू केवल आपके स्थानीय ब्राउज़र मेमोरी में रहते हैं।',
    bn: 'UIDAI বিধি ও ডেটা নিরাপত্তা মানদণ্ড মেনে: আমরা কখনোই আপনার 12-অঙ্কের Aadhaar নম্বর, প্লেইনটেক্সট পাসওয়ার্ড বা ব্যাংক অ্যাকাউন্টের তথ্য কোনো সার্ভারে সংগ্রহ বা সংরক্ষণ করি না। নথির প্রিভিউ শুধুমাত্র আপনার স্থানীয় ব্রাউজার মেমোরিতেই থাকে।'
  },
  'privacy.s3_h': { en: '3. How Your Data is Processed', hi: '3. आपका डेटा कैसे संसाधित होता है', bn: '3. আপনার তথ্য কীভাবে প্রক্রিয়াকৃত হয়' },
  'privacy.s3_p': {
    en: 'Your data is stored securely in Google Cloud Firestore with strict access rules. Only you, authenticated via Firebase Auth, have permission to read or write your personal profile document.',
    hi: 'आपका डेटा कड़े एक्सेस नियमों के साथ Google Cloud Firestore में सुरक्षित रखा जाता है। केवल आप (Firebase Auth से सत्यापित) ही अपने व्यक्तिगत दस्तावेज़ को पढ़ या अपडेट कर सकते हैं।',
    bn: 'আপনার তথ্য কঠোর অ্যাক্সেস নিয়মসহ Google Cloud Firestore-এ সুরক্ষিতভাবে সংরক্ষিত থাকে। শুধুমাত্র Firebase Auth দ্বারা যাচাইকৃত আপনিই নিজের প্রোফাইল নথি পড়তে বা লিখতে পারেন।'
  },
  'privacy.s4_h': { en: '4. Your Rights Under DPDP Act 2023', hi: '4. DPDP अधिनियम 2023 के तहत आपके अधिकार', bn: '4. DPDP আইন 2023 অনুযায়ী আপনার অধিকার' },
  'privacy.s4_p': { en: 'As a Data Principal in India, you hold the following statutory rights:', hi: 'भारत में एक डेटा प्रिंसिपल के रूप में आपके पास निम्नलिखित वैधानिक अधिकार हैं:', bn: 'ভারতে একজন ডেটা প্রিন্সিপাল হিসেবে আপনার নিম্নলিখিত বিধিবদ্ধ অধিকার রয়েছে:' },
  'privacy.s4_li1': {
    en: 'Right of Access & Correction: You can view and edit any profile information at any time in your Profile settings.',
    hi: 'पहुंच व सुधार का अधिकार: आप अपनी प्रोफाइल सेटिंग्स में कभी भी अपनी जानकारी देख और सुधार सकते हैं।',
    bn: 'প্রবেশাধিকার ও সংশোধনের অধিকার: আপনি যেকোনো সময় প্রোফাইল সেটিংসে নিজের তথ্য দেখতে ও সংশোধন করতে পারেন।'
  },
  'privacy.s4_li2': {
    en: 'Right to Erasure ("Delete My Data"): You may permanently delete your entire student record and account at any time via Settings → Delete Account. All associated Firestore data is immediately purged.',
    hi: 'मिटाने का अधिकार ("मेरा डेटा हटाएं"): आप सेटिंग्स → खाता हटाएं के माध्यम से कभी भी अपना पूरा छात्र रिकॉर्ड और खाता स्थायी रूप से हटा सकते हैं।',
    bn: 'মুছে ফেলার অধিকার ("আমার তথ্য মুছুন"): আপনি সেটিংস → অ্যাকাউন্ট মুছুন-এর মাধ্যমে যেকোনো সময় আপনার সম্পূর্ণ শিক্ষার্থী রেকর্ড স্থায়ীভাবে মুছে ফেলতে পারেন।'
  },
  'privacy.s4_li3': {
    en: 'Right to Grievance Redressal: Inquiries may be addressed to our Data Protection Officer at privacy@yogya.in.',
    hi: 'शिकायत निवारण का अधिकार: किसी भी प्रश्न के लिए हमारे डेटा संरक्षण अधिकारी को privacy@yogya.in पर लिखें।',
    bn: 'অভিযোগ নিষ্পত্তির অধিকার: যেকোনো প্রশ্নের জন্য আমাদের ডেটা প্রোটেকশন অফিসারকে privacy@yogya.in-এ ইমেল করুন।'
  },
  'privacy.s5_h': { en: '5. Fraud Disclaimer & Free Service', hi: '5. धोखाधड़ी अस्वीकरण और निःशुल्क सेवा', bn: '5. প্রতারণা দাবিত্যাগ ও বিনামূল্যের পরিষেবা' },
  'privacy.s5_p': {
    en: 'Yogya is 100% free for students. We never charge money, commission, or processing fees. Never pay anyone promising a guaranteed scholarship.',
    hi: 'Yogya छात्रों के लिए 100% मुफ़्त है। हम कभी भी शुल्क, कमीशन या प्रोसेसिंग फीस नहीं लेते। गारंटीड छात्रवृत्ति का झांसा देने वाले किसी व्यक्ति को पैसे न दें।',
    bn: 'Yogya শিক্ষার্থীদের জন্য 100% বিনামূল্যে। আমরা কখনোই টাকা, কমিশন বা প্রসেসিং ফি নিই না। নিশ্চিত বৃত্তির প্রতিশ্রুতি দিয়ে টাকা চাইলে কাউকে অর্থ দেবেন না।'
  },
  'privacy.view_terms': { en: 'View Terms of Service →', hi: 'सेवा की शर्तें देखें →', bn: 'পরিষেবার শর্তাবলি দেখুন →' },

  'terms.badge': { en: 'User Agreement', hi: 'उपयोगकर्ता समझौता', bn: 'ব্যবহারকারীর চুক্তি' },
  'terms.title': { en: 'Terms of Service', hi: 'सेवा की शर्तें', bn: 'পরিষেবার শর্তাবলি' },
  'terms.updated': { en: 'Last updated: November 2024', hi: 'अंतिम अद्यतन: नवंबर 2024', bn: 'সর্বশেষ আপডেট: নভেম্বর 2024' },
  'terms.s1_h': { en: '1. Nature of the Service', hi: '1. सेवा की प्रकृति', bn: '1. পরিষেবার প্রকৃতি' },
  'terms.s1_p': {
    en: 'Yogya is a matching and informational portal created to assist Indian students in identifying public and philanthropic scholarship opportunities. Yogya is not a scholarship disbursing body, government agency, or financial institution.',
    hi: 'Yogya भारतीय छात्रों को सरकारी और परोपकारी छात्रवृत्ति अवसर खोजने में सहायता करने वाला एक सूचना व मिलान पोर्टल है। Yogya कोई छात्रवृत्ति वितरक संस्था, सरकारी एजेंसी या वित्तीय संस्थान नहीं है।',
    bn: 'Yogya ভারতীয় শিক্ষার্থীদের সরকারি ও জনহিতকর বৃত্তির সুযোগ খুঁজে পেতে সাহায্য করার একটি তথ্য ও ম্যাচিং পোর্টাল। Yogya কোনো বৃত্তি প্রদানকারী সংস্থা, সরকারি প্রতিষ্ঠান বা আর্থিক সংস্থা নয়।'
  },
  'terms.notice_h': { en: 'Mandatory Official Verification Notice', hi: 'अनिवार्य आधिकारिक सत्यापन सूचना', bn: 'বাধ্যতামূলক অফিসিয়াল যাচাইকরণ বিজ্ঞপ্তি' },
  'terms.notice_p': {
    en: 'While Yogya parses official government gazettes, NSP notices, and university portals with extreme rigor, all eligibility criteria, deadlines, scholarship amounts, and renewal clauses are subject to change by respective government ministries and foundations. Students must verify all details and submit their final applications on the official provider portal.',
    hi: 'यद्यपि Yogya आधिकारिक सरकारी सूचनाओं, NSP और विश्वविद्यालय पोर्टलों का सावधानी से विश्लेषण करता है, सभी पात्रता शर्तें, अंतिम तिथियां और राशियां संबंधित मंत्रालयों व ट्रस्टों द्वारा बदली जा सकती हैं। छात्रों को हमेशा आधिकारिक पोर्टल पर सभी विवरण सत्यापित करके वहीं अंतिम आवेदन जमा करना चाहिए।',
    bn: 'যদিও Yogya সরকারি বিজ্ঞপ্তি, NSP এবং বিশ্ববিদ্যালয়ের পোর্টাল অত্যন্ত যত্নের সাথে বিশ্লেষণ করে, তবুও সমস্ত যোগ্যতার শর্ত, শেষ তারিখ ও বৃত্তির পরিমাণ সংশ্লিষ্ট মন্ত্রক ও ফাউন্ডেশন দ্বারা পরিবর্তিত হতে পারে। শিক্ষার্থীদের সর্বদা অফিসিয়াল পোর্টালে তথ্য যাচাই করে চূড়ান্ত আবেদন জমা দিতে হবে।'
  },
  'terms.s2_h': { en: '2. Student Accuracy & Responsibility', hi: '2. छात्र की सटीकता और जिम्मेदारी', bn: '2. শিক্ষার্থীর তথ্যের নির্ভুলতা ও দায়িত্ব' },
  'terms.s2_p': {
    en: 'By creating an account, you represent that the name, date of birth, family income, and marks provided correspond to your official matriculation marksheet and government certificates. Misrepresentation of caste, income, or marks on official government scholarship portals constitutes a punishable offense under Indian law.',
    hi: 'खाता बनाकर आप प्रमाणित करते हैं कि दर्ज किया गया नाम, जन्मतिथि, पारिवारिक आय और अंक आपकी आधिकारिक अंकतालिका व सरकारी प्रमाणपत्रों से मेल खाते हैं। आधिकारिक पोर्टलों पर गलत जानकारी देना भारतीय कानून के तहत दंडनीय अपराध है।',
    bn: 'অ্যাকাউন্ট তৈরি করার মাধ্যমে আপনি নিশ্চিত করেন যে প্রদত্ত নাম, জন্মতারিখ, পারিবারিক আয় এবং নম্বর আপনার সরকারি মার্কশিট ও শংসাপত্রের সাথে সামঞ্জস্যপূর্ণ। সরকারি বৃত্তি পোর্টালে ভুল তথ্য প্রদান ভারতীয় আইনে দণ্ডনীয় অপরাধ।'
  },
  'terms.s3_h': { en: '3. Zero-Fee Commitment (Anti-Fraud)', hi: '3. शून्य-शुल्क प्रतिबद्धता (धोखाधड़ी से सुरक्षा)', bn: '3. শূন্য-ফি প্রতিশ্রুতি (প্রতারণা প্রতিরোধ)' },
  'terms.s3_p': {
    en: 'Yogya is strictly free for all students. We never solicit application fees, courier charges, or commissions. If any person or agent requests money posing as a representative of Yogya, please report them to cybercrime.gov.in immediately.',
    hi: 'Yogya सभी छात्रों के लिए पूरी तरह मुफ़्त है। हम कभी भी आवेदन शुल्क, कूरियर चार्ज या कमीशन नहीं मांगते। यदि कोई व्यक्ति Yogya के प्रतिनिधि के रूप में पैसे मांगे, तो तुरंत cybercrime.gov.in पर रिपोर्ट करें।',
    bn: 'Yogya সমস্ত শিক্ষার্থীর জন্য সম্পূর্ণ বিনামূল্যে। আমরা কখনোই আবেদন ফি, কুরিয়ার চার্জ বা কমিশন চাই না। কেউ Yogya-র প্রতিনিধি সেজে টাকা চাইলে অবিলম্বে cybercrime.gov.in-এ অভিযোগ করুন।'
  },
  'terms.s4_h': { en: '4. Account Termination & Deletion', hi: '4. खाता समाप्ति और विलोपन', bn: '4. অ্যাকাউন্ট বাতিল ও মুছে ফেলা' },
  'terms.s4_p': {
    en: 'You may discontinue use of the service and delete your account along with all associated cloud data at any time via Settings.',
    hi: 'आप सेटिंग्स के माध्यम से किसी भी समय सेवा का उपयोग बंद कर सकते हैं और अपना खाता तथा सारा क्लाउड डेटा हटा सकते हैं।',
    bn: 'আপনি যেকোনো সময় সেটিংস-এর মাধ্যমে পরিষেবা ব্যবহার বন্ধ করতে এবং আপনার অ্যাকাউন্ট ও সমস্ত ক্লাউড তথ্য মুছে ফেলতে পারেন।'
  },
  'terms.view_privacy': { en: 'View Privacy Policy →', hi: 'गोपनीयता नीति देखें →', bn: 'গোপনীয়তা নীতি দেখুন →' }
} as const satisfies Record<string, TranslationEntry>;

export type TranslationKey = keyof typeof translations;

const LATN_LOCALE = 'en-IN-u-nu-latn';

/**
 * Formats numbers using Latin digits (0-9) across all languages.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat(LATN_LOCALE).format(value);
}

/**
 * Formats dates using Latin digits (0-9) across all languages.
 */
export function formatDate(
  dateInput: string | Date,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
): string {
  const dateObj = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(dateObj.getTime())) {
    return typeof dateInput === 'string' ? dateInput : '';
  }
  return new Intl.DateTimeFormat(LATN_LOCALE, options).format(dateObj);
}

/**
 * Resolves a localized scholarship field ({ en, hi, bn } or string) in the selected language.
 */
export function getLocalizedText(
  value: string | LocalizedText | undefined,
  lang: LanguageCode
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.en || '';
}

/**
 * Interpolates {placeholders} and falls back to English if key is missing in hi/bn.
 */
export function translateKey(
  key: string,
  lang: LanguageCode = 'en',
  params?: Record<string, string | number>
): string {
  const entry = (translations as Record<string, TranslationEntry | undefined>)[key];
  if (!entry) {
    return '';
  }
  let text = entry[lang] || entry.en;
  if (params) {
    Object.entries(params).forEach(([paramKey, paramValue]) => {
      const formattedVal =
        typeof paramValue === 'number' ? formatNumber(paramValue) : String(paramValue);
      text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), formattedVal);
    });
  }
  return text;
}
