/**
 * @file firebase.ts
 * Real Firebase initialization and client instances for Yogya.
 * Configured with project: yogya-7e838
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';
import firebaseConfig from '../../firebase-applet-config.json';
import type { LanguageCode } from '../types';
import { translateKey } from './i18n';

interface FirebaseAppletConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  measurementId?: string;
  firestoreDatabaseId?: string;
}

const typedConfig = firebaseConfig as FirebaseAppletConfig;

// Initialize Firebase App singleton
export const app = !getApps().length ? initializeApp(typedConfig) : getApp();

// Real Firebase Authentication instance
export const auth = getAuth(app);

// Real Cloud Functions and Firebase Storage instances
export const functions = getFunctions(app);
export const storage = getStorage(app);

// Real Google Auth Provider with forced account chooser
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Real Cloud Firestore instance (matches Console projectId and databaseId, defaulting to '(default)')
export const firebaseProjectId = typedConfig.projectId;
export const firestoreDatabaseId = typedConfig.firestoreDatabaseId || '(default)';
export const db = typedConfig.firestoreDatabaseId
  ? getFirestore(app, typedConfig.firestoreDatabaseId)
  : getFirestore(app);

// Non-blocking connection verification against Firestore server
if (typeof window !== 'undefined') {
  getDocFromServer(doc(db, 'config', 'siteSettings')).catch((error: any) => {
    if (error?.message?.includes('the client is offline')) {
      console.error(error?.code || 'firestore/offline', 'Please check your Firebase configuration.', error);
    }
  });
}

// Safe Analytics initialization
export const initAnalytics = async () => {
  if (typeof window !== 'undefined') {
    try {
      const supported = await isSupported();
      if (supported) {
        return getAnalytics(app);
      }
    } catch {
      // Optional analytics
    }
  }
  return null;
};

initAnalytics();

function getStoredLang(): LanguageCode {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('yogya.lang') || localStorage.getItem('yogya_lang');
    if (saved === 'en' || saved === 'hi' || saved === 'bn') return saved;
  }
  return 'en';
}

/**
 * Format Firebase Auth and Firestore errors into clear, actionable localized messages
 */
export function formatFirebaseAuthError(error: any, lang?: LanguageCode): string {
  const activeLang = lang || getStoredLang();
  if (!error) return translateKey('err.unknown', activeLang) || 'An unknown error occurred. Please try again.';

  const code: string = typeof error?.code === 'string' ? error.code : '';
  const message: string = typeof error?.message === 'string' ? error.message : '';

  const expectedUserCodes = new Set([
    'auth/wrong-password',
    'auth/invalid-credential',
    'auth/user-not-found',
    'auth/email-already-in-use',
    'auth/weak-password',
    'auth/invalid-email',
    'auth/popup-closed-by-user'
  ]);

  if (expectedUserCodes.has(code)) {
    console.warn(code, message || '(expected auth rejection)');
  } else {
    console.error(code || 'firebase/unknown-error', message || '(no message)', error);
  }

  const domain = typeof window !== 'undefined' ? window.location.hostname : 'current domain';

  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return translateKey('err.auth.wrong_credential', activeLang);
    case 'auth/user-not-found':
      return translateKey('err.auth.user_not_found', activeLang);
    case 'auth/email-already-in-use':
      return translateKey('err.auth.email_in_use', activeLang);
    case 'auth/weak-password':
      return translateKey('val.password_weak', activeLang);
    case 'auth/operation-not-allowed':
      return translateKey('err.auth.operation_not_allowed', activeLang);
    case 'auth/popup-closed-by-user':
      return translateKey('err.auth.popup_closed', activeLang);
    case 'auth/popup-blocked':
      return translateKey('err.auth.popup_blocked', activeLang);
    case 'auth/network-request-failed':
      return translateKey('err.auth.network', activeLang);
    case 'auth/unauthorized-domain':
      return translateKey('err.auth.unauthorized_domain', activeLang, { domain });
    case 'auth/invalid-email':
      return translateKey('val.email_invalid', activeLang);
    case 'auth/user-disabled':
      return translateKey('err.auth.user_disabled', activeLang);
    case 'auth/too-many-requests':
      return translateKey('err.auth.too_many_requests', activeLang);
    case 'auth/requires-recent-login':
      return translateKey('err.auth.requires_recent_login', activeLang);
    case 'auth/account-exists-with-different-credential':
      return translateKey('err.auth.account_exists_different_cred', activeLang);
    case 'auth/invalid-api-key':
      return translateKey('err.auth.invalid_api_key', activeLang);
    case 'auth/internal-error':
      return translateKey('err.auth.internal_error', activeLang);
    case 'auth/admin-restricted-operation':
      return translateKey('err.auth.admin_restricted', activeLang);
    case 'permission-denied':
    case 'firestore/permission-denied':
      return translateKey('err.firestore.permission_denied', activeLang);
    case 'unavailable':
    case 'firestore/unavailable':
      return translateKey('err.firestore.unavailable', activeLang);
    case 'failed-precondition':
    case 'firestore/failed-precondition':
      return translateKey('err.firestore.failed_precondition', activeLang);
    case 'not-found':
    case 'firestore/not-found':
      return translateKey('err.firestore.not_found', activeLang);
    default:
      if (/permission-denied|insufficient permissions/i.test(message)) {
        return translateKey('err.firestore.permission_denied', activeLang);
      }
      if (code) {
        return `${message || translateKey('err.unknown', activeLang)} (${code})`;
      }
      return message || translateKey('err.unknown', activeLang);
  }
}

export default app;
