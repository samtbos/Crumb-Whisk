import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import type { BakingCategory } from '../data/recipes';
import {
  appleProvider,
  auth,
  BLUEPRINT_LIMITS,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  type BakingBatchScale,
  type BakingOutcome,
  type PreferredUnits,
} from '../firebase';

export interface UserProfileRecord {
  userId: string;
  displayName: string;
  preferredUnits: PreferredUnits;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface BakingLogRecord {
  id: string;
  userId: string;
  recipeId: string;
  recipeSlug: string;
  recipeTitle: string;
  category: BakingCategory;
  bakedOn: string;
  batchScale: BakingBatchScale;
  outcome: BakingOutcome;
  rating: number;
  notes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface NewBakingLogInput {
  recipeId: string;
  recipeSlug: string;
  recipeTitle: string;
  category: BakingCategory;
  bakedOn: string;
  batchScale: BakingBatchScale;
  outcome: BakingOutcome;
  rating: number;
  notes: string;
}

export interface UpdateBakingLogInput {
  bakedOn: string;
  batchScale: BakingBatchScale;
  outcome: BakingOutcome;
  rating: number;
  notes: string;
}

export interface SavedRecipeRecord {
  recipeId: string;
  userId: string;
  note: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type AuthModalMode = 'signin' | 'signup';

interface FirebaseContextValue {
  user: User | null;
  isVerified: boolean;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithApple: () => Promise<boolean>;
  signUpWithEmail: (params: {
    displayName: string;
    email: string;
    password: string;
  }) => Promise<boolean>;
  signInWithEmail: (params: { email: string; password: string }) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshEmailVerification: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  userProfile: UserProfileRecord | null;
  updateUserProfile: (updates: {
    displayName?: string;
    preferredUnits?: PreferredUnits;
  }) => Promise<void>;
  bakingHistory: BakingLogRecord[];
  bakingHistoryLoading: boolean;
  addBakingLog: (input: NewBakingLogInput) => Promise<void>;
  updateBakingLog: (logId: string, updates: UpdateBakingLogInput) => Promise<void>;
  deleteBakingLog: (logId: string) => Promise<void>;
  savedMap: Record<string, SavedRecipeRecord>;
  savedIds: string[];
  toggleSaveRecipe: (recipeId: string) => Promise<void>;
  updateRecipeNote: (recipeId: string, note: string) => Promise<void>;
  syncError: string | null;
}

const LOCAL_STORAGE_KEY = 'crumb-and-whisk-saved';

function readLocalSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(
          (id): id is string => typeof id === 'string' && BLUEPRINT_LIMITS.ID_PATTERN.test(id)
        )
      : [];
  } catch {
    return [];
  }
}

function getFriendlyAuthError(err: unknown, providerLabel: string): string | null {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return null;
    case 'auth/popup-blocked':
      return `Your browser blocked the ${providerLabel} popup. Please allow popups for this site and try again.`;
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return `${providerLabel} sign-in is not enabled yet in Firebase Console. Enable ${providerLabel} under Authentication → Sign-in method, then try again.`;
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with that email using another sign-in method. Sign in with your original method instead.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Please choose a password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Double-check your details or reset your password.';
    case 'auth/too-many-requests':
      return 'Too many attempts right now. Please wait a moment and try again.';
    case 'auth/unauthorized-domain':
      return `This domain (${window.location.hostname}) is not authorized yet in Firebase Console. Add it under Authentication → Settings → Authorized domains.`;
    case 'auth/network-request-failed':
      return 'Network error while reaching Firebase Authentication. Check your connection and try again.';
    default:
      return `Could not complete ${providerLabel} authentication (${code || 'unknown error'}). Please try again.`;
  }
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signup');

  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [bakingHistory, setBakingHistory] = useState<BakingLogRecord[]>([]);
  const [bakingHistoryLoading, setBakingHistoryLoading] = useState(false);

  const [localSavedIds, setLocalSavedIds] = useState<string[]>(() => readLocalSavedIds());
  const [remoteSavedMap, setRemoteSavedMap] = useState<Record<string, SavedRecipeRecord>>({});

  // Cache whether /users/{uid} has been confirmed to exist this session
  const profileEnsuredUidRef = useRef<string | null>(null);

  // Persist guest bookmarks locally
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localSavedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [localSavedIds]);

  // Track Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsVerified(Boolean(nextUser?.emailVerified));
      setAuthReady(true);
      setSyncError(null);
      if (!nextUser) {
        profileEnsuredUidRef.current = null;
        setUserProfile(null);
        setBakingHistory([]);
        setBakingHistoryLoading(false);
        setRemoteSavedMap({});
      }
    });
    return () => unsubscribe();
  }, []);

  // Ensure /users/{uid} exists before writing to subcollections (Master Gate invariant)
  const ensureUserProfile = useCallback(async (targetUser: User): Promise<void> => {
    if (!targetUser.emailVerified || !BLUEPRINT_LIMITS.ID_PATTERN.test(targetUser.uid)) return;
    if (profileEnsuredUidRef.current === targetUser.uid) return;

    const profilePath = `users/${targetUser.uid}`;
    const profileRef = doc(db, 'users', targetUser.uid);

    try {
      const snap = await getDoc(profileRef);
      if (!snap.exists()) {
        const fallbackName = (
          targetUser.displayName?.trim() ||
          targetUser.email?.split('@')[0] ||
          'Home Baker'
        ).slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);

        await setDoc(profileRef, {
          userId: targetUser.uid,
          displayName: fallbackName || 'Home Baker',
          preferredUnits: 'us' as PreferredUnits,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      profileEnsuredUidRef.current = targetUser.uid;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }, []);

  // Sync UserProfile, SavedRecipes, and BakingHistory once authenticated & verified
  useEffect(() => {
    if (!authReady || !user || !isVerified) {
      setUserProfile(null);
      setBakingHistory([]);
      setBakingHistoryLoading(false);
      setRemoteSavedMap({});
      return;
    }

    let cancelled = false;
    setBakingHistoryLoading(true);

    // Ensure parent profile exists immediately on verified sign-in
    void ensureUserProfile(user).catch(() => {
      if (!cancelled) {
        setSyncError('Unable to initialize your baker profile right now.');
      }
    });

    // 1. User Profile listener
    const profilePath = `users/${user.uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (docSnap) => {
        if (docSnap.exists()) {
          profileEnsuredUidRef.current = user.uid;
          const data = docSnap.data();
          setUserProfile({
            userId: String(data.userId ?? user.uid),
            displayName: String(data.displayName ?? user.displayName ?? 'Home Baker'),
            preferredUnits: data.preferredUnits === 'metric' ? 'metric' : 'us',
            createdAt: (data.createdAt as Timestamp) ?? null,
            updatedAt: (data.updatedAt as Timestamp) ?? null,
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, profilePath);
        } catch {
          // Logged for diagnostics
        }
      }
    );

    // 2. Baking History listener
    const historyColPath = `users/${user.uid}/bakingHistory`;
    const historyQuery = query(
      collection(db, 'users', user.uid, 'bakingHistory'),
      where('userId', '==', user.uid)
    );
    const unsubHistory = onSnapshot(
      historyQuery,
      (snapshot) => {
        const logs: BakingLogRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          logs.push({
            id: docSnap.id,
            userId: String(data.userId ?? user.uid),
            recipeId: String(data.recipeId ?? ''),
            recipeSlug: String(data.recipeSlug ?? ''),
            recipeTitle: String(data.recipeTitle ?? 'Baked Recipe'),
            category: (data.category as BakingCategory) ?? 'Cakes',
            bakedOn: String(data.bakedOn ?? getTodayIsoDate()),
            batchScale: (data.batchScale as BakingBatchScale) ?? '1x',
            outcome: (data.outcome as BakingOutcome) ?? 'Turned Out Great',
            rating: Number(data.rating ?? 5),
            notes: typeof data.notes === 'string' ? data.notes : '',
            createdAt: (data.createdAt as Timestamp) ?? null,
            updatedAt: (data.updatedAt as Timestamp) ?? null,
          });
        });
        logs.sort((a, b) => {
          if (a.bakedOn !== b.bakedOn) {
            return b.bakedOn.localeCompare(a.bakedOn);
          }
          const aMs = a.createdAt ? a.createdAt.toMillis() : Date.now();
          const bMs = b.createdAt ? b.createdAt.toMillis() : Date.now();
          return bMs - aMs;
        });
        setBakingHistory(logs);
        setBakingHistoryLoading(false);
      },
      (error) => {
        setBakingHistoryLoading(false);
        setSyncError('Unable to sync baking history right now.');
        try {
          handleFirestoreError(error, OperationType.LIST, historyColPath);
        } catch {
          // Logged for diagnostics
        }
      }
    );

    // 3. Saved Recipes listener
    const savedColPath = `users/${user.uid}/savedRecipes`;
    const savedQuery = query(
      collection(db, 'users', user.uid, 'savedRecipes'),
      where('userId', '==', user.uid)
    );

    const unsubSaved = onSnapshot(
      savedQuery,
      (snapshot) => {
        const nextMap: Record<string, SavedRecipeRecord> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          nextMap[docSnap.id] = {
            recipeId: String(data.recipeId ?? docSnap.id),
            userId: String(data.userId ?? user.uid),
            note: typeof data.note === 'string' ? data.note : '',
            createdAt: (data.createdAt as Timestamp) ?? null,
            updatedAt: (data.updatedAt as Timestamp) ?? null,
          };
        });
        setRemoteSavedMap(nextMap);

        // Migrate any guest localStorage bookmarks on first verified sign-in
        const pendingLocal = readLocalSavedIds().filter((id) => !nextMap[id]);
        if (pendingLocal.length > 0) {
          ensureUserProfile(user)
            .then(() =>
              Promise.all(
                pendingLocal.map(async (recipeId) => {
                  if (!BLUEPRINT_LIMITS.ID_PATTERN.test(recipeId)) return;
                  const docPath = `${savedColPath}/${recipeId}`;
                  try {
                    await setDoc(doc(db, 'users', user.uid, 'savedRecipes', recipeId), {
                      userId: user.uid,
                      recipeId,
                      note: '',
                      createdAt: serverTimestamp(),
                      updatedAt: serverTimestamp(),
                    });
                  } catch (err) {
                    handleFirestoreError(err, OperationType.CREATE, docPath);
                  }
                })
              )
            )
            .then(() => {
              setLocalSavedIds([]);
            })
            .catch(() => {
              // Error already logged by handleFirestoreError
            });
        }
      },
      (error) => {
        setSyncError('Unable to sync saved recipes right now.');
        try {
          handleFirestoreError(error, OperationType.LIST, savedColPath);
        } catch {
          // Logged for diagnostics
        }
      }
    );

    return () => {
      cancelled = true;
      unsubProfile();
      unsubHistory();
      unsubSaved();
    };
  }, [authReady, user, isVerified, ensureUserProfile]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const openAuthModal = useCallback((mode: AuthModalMode = 'signup') => {
    setAuthError(null);
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'Google');
      if (friendly) setAuthError(friendly);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signInWithApple = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, appleProvider);
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'Apple');
      if (friendly) setAuthError(friendly);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signUpWithEmail = useCallback(
    async ({
      displayName,
      email,
      password,
    }: {
      displayName: string;
      email: string;
      password: string;
    }): Promise<boolean> => {
      setAuthError(null);
      const cleanName = displayName.trim().slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
      const cleanEmail = email.trim();

      if (!cleanName) {
        setAuthError('Please enter your baker display name.');
        return false;
      }
      if (!cleanEmail) {
        setAuthError('Please enter your email address.');
        return false;
      }
      if (password.length < 6) {
        setAuthError('Please choose a password with at least 6 characters.');
        return false;
      }

      setAuthLoading(true);
      try {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(credential.user, { displayName: cleanName });
        try {
          await sendEmailVerification(credential.user);
        } catch {
          // Account created; user can resend verification from banner
        }
        setUser(auth.currentUser);
        setIsVerified(Boolean(auth.currentUser?.emailVerified));
        return true;
      } catch (err) {
        const friendly = getFriendlyAuthError(err, 'Email');
        if (friendly) setAuthError(friendly);
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const signInWithEmail = useCallback(
    async ({ email, password }: { email: string; password: string }): Promise<boolean> => {
      setAuthError(null);
      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        setAuthError('Please enter both your email address and password.');
        return false;
      }

      setAuthLoading(true);
      try {
        const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
        setIsVerified(Boolean(credential.user.emailVerified));
        if (credential.user.emailVerified) {
          setAuthModalOpen(false);
        }
        return true;
      } catch (err) {
        const friendly = getFriendlyAuthError(err, 'Email');
        if (friendly) setAuthError(friendly);
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<boolean> => {
    setAuthError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setAuthError('Please enter your email address to reset your password.');
      return false;
    }
    setAuthLoading(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return true;
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'Email');
      if (friendly) setAuthError(friendly);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    if (!auth.currentUser) return false;
    setAuthLoading(true);
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'Email verification');
      if (friendly) setAuthError(friendly);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshEmailVerification = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    if (!auth.currentUser) return false;
    setAuthLoading(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const verified = Boolean(auth.currentUser.emailVerified);
      setIsVerified(verified);
      setUser(auth.currentUser);
      if (verified) {
        setAuthModalOpen(false);
      } else {
        setAuthError(
          'Your email is not verified yet. Please click the verification link in your inbox, then try again.'
        );
      }
      return verified;
    } catch {
      setAuthError('Could not refresh verification status. Please try again.');
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Could not sign out right now.');
    }
  }, []);

  const updateUserProfile = useCallback(
    async (updates: { displayName?: string; preferredUnits?: PreferredUnits }) => {
      if (!user || !isVerified) return;
      await ensureUserProfile(user);

      const profilePath = `users/${user.uid}`;
      const profileRef = doc(db, 'users', user.uid);
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };

      if (typeof updates.displayName === 'string') {
        const cleanName = updates.displayName.trim().slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
        if (cleanName.length >= 1) {
          payload.displayName = cleanName;
        }
      }

      if (
        updates.preferredUnits &&
        BLUEPRINT_LIMITS.VALID_UNIT_PREFERENCES.includes(updates.preferredUnits)
      ) {
        payload.preferredUnits = updates.preferredUnits;
      }

      if (Object.keys(payload).length === 1) return;

      try {
        await updateDoc(profileRef, payload);
        if (typeof payload.displayName === 'string' && auth.currentUser) {
          await updateProfile(auth.currentUser, { displayName: payload.displayName });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    },
    [user, isVerified, ensureUserProfile]
  );

  const addBakingLog = useCallback(
    async (input: NewBakingLogInput) => {
      if (!user || !isVerified) {
        throw new Error('Please sign in with a verified account to log your baking history.');
      }

      if (
        !BLUEPRINT_LIMITS.ID_PATTERN.test(input.recipeId) ||
        !BLUEPRINT_LIMITS.ID_PATTERN.test(input.recipeSlug)
      ) {
        throw new Error('Invalid recipe identifier.');
      }

      await ensureUserProfile(user);

      const safeDate = BLUEPRINT_LIMITS.DATE_PATTERN.test(input.bakedOn)
        ? input.bakedOn
        : getTodayIsoDate();
      const safeScale: BakingBatchScale = BLUEPRINT_LIMITS.VALID_BATCH_SCALES.includes(
        input.batchScale
      )
        ? input.batchScale
        : '1x';
      const safeOutcome: BakingOutcome = BLUEPRINT_LIMITS.VALID_BAKING_OUTCOMES.includes(
        input.outcome
      )
        ? input.outcome
        : 'Turned Out Great';
      const safeCategory: BakingCategory = BLUEPRINT_LIMITS.VALID_BAKING_CATEGORIES.includes(
        input.category
      )
        ? input.category
        : 'Cakes';
      const safeRating = Math.min(5, Math.max(1, Math.round(input.rating)));
      const safeTitle = input.recipeTitle.trim().slice(0, BLUEPRINT_LIMITS.RECIPE_TITLE_MAX);
      const safeNotes = input.notes.trim().slice(0, BLUEPRINT_LIMITS.BAKING_NOTES_MAX);

      const logId = `bake_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const docPath = `users/${user.uid}/bakingHistory/${logId}`;

      try {
        await setDoc(doc(db, 'users', user.uid, 'bakingHistory', logId), {
          userId: user.uid,
          recipeId: input.recipeId,
          recipeSlug: input.recipeSlug,
          recipeTitle: safeTitle || 'Baked Recipe',
          category: safeCategory,
          bakedOn: safeDate,
          batchScale: safeScale,
          outcome: safeOutcome,
          rating: safeRating,
          notes: safeNotes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      }
    },
    [user, isVerified, ensureUserProfile]
  );

  const updateBakingLog = useCallback(
    async (logId: string, updates: UpdateBakingLogInput) => {
      if (!user || !isVerified || !BLUEPRINT_LIMITS.ID_PATTERN.test(logId)) return;
      await ensureUserProfile(user);

      const safeDate = BLUEPRINT_LIMITS.DATE_PATTERN.test(updates.bakedOn)
        ? updates.bakedOn
        : getTodayIsoDate();
      const safeScale: BakingBatchScale = BLUEPRINT_LIMITS.VALID_BATCH_SCALES.includes(
        updates.batchScale
      )
        ? updates.batchScale
        : '1x';
      const safeOutcome: BakingOutcome = BLUEPRINT_LIMITS.VALID_BAKING_OUTCOMES.includes(
        updates.outcome
      )
        ? updates.outcome
        : 'Turned Out Great';
      const safeRating = Math.min(5, Math.max(1, Math.round(updates.rating)));
      const safeNotes = updates.notes.trim().slice(0, BLUEPRINT_LIMITS.BAKING_NOTES_MAX);

      const docPath = `users/${user.uid}/bakingHistory/${logId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'bakingHistory', logId), {
          bakedOn: safeDate,
          batchScale: safeScale,
          outcome: safeOutcome,
          rating: safeRating,
          notes: safeNotes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    },
    [user, isVerified, ensureUserProfile]
  );

  const deleteBakingLog = useCallback(
    async (logId: string) => {
      if (!user || !isVerified || !BLUEPRINT_LIMITS.ID_PATTERN.test(logId)) return;
      await ensureUserProfile(user);

      const docPath = `users/${user.uid}/bakingHistory/${logId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'bakingHistory', logId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }
    },
    [user, isVerified, ensureUserProfile]
  );

  const savedMap = useMemo<Record<string, SavedRecipeRecord>>(() => {
    if (user && isVerified) {
      return remoteSavedMap;
    }
    const guestMap: Record<string, SavedRecipeRecord> = {};
    localSavedIds.forEach((id) => {
      guestMap[id] = { recipeId: id, userId: 'guest', note: '' };
    });
    return guestMap;
  }, [user, isVerified, remoteSavedMap, localSavedIds]);

  const savedIds = useMemo(() => Object.keys(savedMap), [savedMap]);

  const toggleSaveRecipe = useCallback(
    async (recipeId: string) => {
      if (!BLUEPRINT_LIMITS.ID_PATTERN.test(recipeId)) return;

      if (!user || !isVerified) {
        setLocalSavedIds((prev) =>
          prev.includes(recipeId) ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
        );
        return;
      }

      await ensureUserProfile(user);
      const docPath = `users/${user.uid}/savedRecipes/${recipeId}`;
      const docRef = doc(db, 'users', user.uid, 'savedRecipes', recipeId);
      const isAlreadySaved = Boolean(remoteSavedMap[recipeId]);

      if (isAlreadySaved) {
        try {
          await deleteDoc(docRef);
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, docPath);
        }
      } else {
        try {
          await setDoc(docRef, {
            userId: user.uid,
            recipeId,
            note: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, docPath);
        }
      }
    },
    [user, isVerified, remoteSavedMap, ensureUserProfile]
  );

  const updateRecipeNote = useCallback(
    async (recipeId: string, rawNote: string) => {
      if (!user || !isVerified || !BLUEPRINT_LIMITS.ID_PATTERN.test(recipeId)) return;

      await ensureUserProfile(user);
      const sanitizedNote = rawNote.trim().slice(0, BLUEPRINT_LIMITS.SAVED_NOTE_MAX);
      const docPath = `users/${user.uid}/savedRecipes/${recipeId}`;
      const docRef = doc(db, 'users', user.uid, 'savedRecipes', recipeId);
      const exists = Boolean(remoteSavedMap[recipeId]);

      if (exists) {
        try {
          await updateDoc(docRef, {
            note: sanitizedNote,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, docPath);
        }
      } else {
        try {
          await setDoc(docRef, {
            userId: user.uid,
            recipeId,
            note: sanitizedNote,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, docPath);
        }
      }
    },
    [user, isVerified, remoteSavedMap, ensureUserProfile]
  );

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      isVerified,
      authReady,
      authLoading,
      authError,
      clearAuthError,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithApple,
      signUpWithEmail,
      signInWithEmail,
      sendPasswordReset,
      resendVerificationEmail,
      refreshEmailVerification,
      signOutUser,
      userProfile,
      updateUserProfile,
      bakingHistory,
      bakingHistoryLoading,
      addBakingLog,
      updateBakingLog,
      deleteBakingLog,
      savedMap,
      savedIds,
      toggleSaveRecipe,
      updateRecipeNote,
      syncError,
    }),
    [
      user,
      isVerified,
      authReady,
      authLoading,
      authError,
      clearAuthError,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithApple,
      signUpWithEmail,
      signInWithEmail,
      sendPasswordReset,
      resendVerificationEmail,
      refreshEmailVerification,
      signOutUser,
      userProfile,
      updateUserProfile,
      bakingHistory,
      bakingHistoryLoading,
      addBakingLog,
      updateBakingLog,
      deleteBakingLog,
      savedMap,
      savedIds,
      toggleSaveRecipe,
      updateRecipeNote,
      syncError,
    ]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside a FirebaseProvider');
  }
  return ctx;
}
