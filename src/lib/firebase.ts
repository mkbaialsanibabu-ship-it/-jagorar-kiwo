import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { LanguageCode } from '../i18n/translations';
import type { AnimalId, UserProfileRecord } from '../types';

export const BOOTSTRAP_ADMIN_EMAIL = 'mkbaialsanibabu@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

const VALID_LANGS: ReadonlySet<string> = new Set([
  'ha',
  'en',
  'fr',
  'ar',
  'sw',
  'yo',
  'ig',
  'pt',
]);

function sanitizeLang(lang: string): LanguageCode {
  return (VALID_LANGS.has(lang) ? lang : 'ha') as LanguageCode;
}

function sanitizePhotoUrl(url: string | null | undefined): string {
  if (!url) return '';
  return url.startsWith('https://') ? url.slice(0, 500) : '';
}

function sanitizeDisplayName(name: string | null | undefined, email: string): string {
  const raw = (name || email.split('@')[0] || 'Farmer').trim();
  return raw.slice(0, 120);
}

/**
 * Ensures a signed-in user has a synced profile document at /users/{uid}.
 * Bootstraps /admins/{uid} when the verified bootstrap admin signs in.
 */
export async function ensureUserProfile(
  user: User,
  preferredLanguage: LanguageCode
): Promise<UserProfileRecord> {
  const uid = user.uid;
  const email = (user.email || '').trim().slice(0, 200);
  const displayName = sanitizeDisplayName(user.displayName, email);
  const photoURL = sanitizePhotoUrl(user.photoURL);
  const lang = sanitizeLang(preferredLanguage);
  const isBootstrap =
    user.emailVerified === true &&
    email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  const userRef = doc(db, 'users', uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  if (!existingSnap.exists()) {
    const newProfile = {
      uid,
      email,
      displayName,
      photoURL,
      role: isBootstrap ? 'admin' : 'user',
      isPremium: isBootstrap,
      accessStatus: 'active',
      preferredLanguage: lang,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastSeenAt: serverTimestamp(),
    };

    try {
      if (isBootstrap) {
        const batch = writeBatch(db);
        batch.set(userRef, newProfile);
        batch.set(doc(db, 'admins', uid), {
          uid,
          email,
          createdAt: serverTimestamp(),
        });
        await batch.commit();
      } else {
        await setDoc(userRef, newProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
    }

    return {
      uid,
      email,
      displayName,
      photoURL,
      role: isBootstrap ? 'admin' : 'user',
      isPremium: isBootstrap,
      accessStatus: 'active',
      preferredLanguage: lang,
    };
  }

  const data = existingSnap.data() as Record<string, unknown>;
  const safeRole = data.role === 'admin' || isBootstrap ? 'admin' : 'user';
  const safePremium = Boolean(data.isPremium) || isBootstrap;
  const safeStatus = data.accessStatus === 'suspended' && !isBootstrap ? 'suspended' : 'active';
  const safeLang = sanitizeLang(String(data.preferredLanguage || lang));

  try {
    await updateDoc(userRef, {
      displayName,
      photoURL,
      preferredLanguage: safeLang,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (isBootstrap) {
      const adminRef = doc(db, 'admins', uid);
      const adminSnap = await getDoc(adminRef);
      if (!adminSnap.exists()) {
        await setDoc(adminRef, {
          uid,
          email,
          createdAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    // Non-fatal if offline or transient; surface permission issues properly
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }

  return {
    uid,
    email,
    displayName,
    photoURL,
    role: safeRole,
    isPremium: safePremium,
    accessStatus: safeStatus,
    preferredLanguage: safeLang,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    lastSeenAt: data.lastSeenAt,
  };
}

export async function updateUserLanguagePreference(
  uid: string,
  language: LanguageCode
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredLanguage: sanitizeLang(language),
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }
}

export async function logAiUsage(
  userId: string,
  species: AnimalId | 'general',
  language: LanguageCode
): Promise<void> {
  try {
    await addDoc(collection(db, 'aiUsageLogs'), {
      userId,
      species,
      language: sanitizeLang(language),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Never break the farmer's AI chat flow for non-blocking analytics metadata
    console.warn('AI usage log skipped:', error instanceof Error ? error.message : error);
  }
}
