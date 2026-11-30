import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const appleProvider = new OAuthProvider('apple.com');
appleProvider.addScope('email');
appleProvider.addScope('name');

// Verbatim validation boundaries synchronized with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]{1,128}$/,
  DATE_PATTERN: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  DISPLAY_NAME_MAX: 80,
  RECIPE_TITLE_MAX: 140,
  BAKING_NOTES_MAX: 500,
  SAVED_NOTE_MAX: 400,
  AUTHOR_NAME_MAX: 80,
  REVIEW_COMMENT_MIN: 5,
  REVIEW_COMMENT_MAX: 600,
  CONTACT_NAME_MAX: 100,
  CONTACT_EMAIL_MAX: 160,
  CONTACT_MESSAGE_MIN: 5,
  CONTACT_MESSAGE_MAX: 1500,
  VALID_UNIT_PREFERENCES: ['us', 'metric'] as const,
  VALID_BAKING_CATEGORIES: [
    'Cakes',
    'Muffins & Scones',
    'Waffles & Doughnuts',
    'Cookies & Bars',
  ] as const,
  VALID_BATCH_SCALES: ['0.5x', '1x', '2x'] as const,
  VALID_BAKING_OUTCOMES: [
    'Turned Out Great',
    'Good — Minor Tweak',
    'Needs Another Try',
  ] as const,
  VALID_CONTACT_TOPICS: [
    'Baking Question or Recipe Help',
    'Ingredient Substitution or Pan Size',
    'Nutrition Label Inquiry',
    'Privacy or Advertising Question',
  ] as const,
};

export type PreferredUnits = (typeof BLUEPRINT_LIMITS.VALID_UNIT_PREFERENCES)[number];
export type BakingBatchScale = (typeof BLUEPRINT_LIMITS.VALID_BATCH_SCALES)[number];
export type BakingOutcome = (typeof BLUEPRINT_LIMITS.VALID_BAKING_OUTCOMES)[number];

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

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();
