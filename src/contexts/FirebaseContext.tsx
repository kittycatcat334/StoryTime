import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { auth, CURATOR_EMAIL, db, googleProvider } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { STORY_BOUNDS } from '../lib/validation';
import type { UserProfile } from '../types';

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  isCurator: boolean;
  profile: UserProfile | null;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updatePenNameProfile: (penName: string, bio: string) => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isCurator, setIsCurator] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserRecord = useCallback(async (firebaseUser: User) => {
    const userPath = `users/${firebaseUser.uid}`;
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      } else if (firebaseUser.email && firebaseUser.emailVerified) {
        const displayName = (firebaseUser.displayName || firebaseUser.email.split('@')[0] || 'Writer').slice(0, 80);
        const newProfile = {
          uid: firebaseUser.uid,
          displayName,
          email: firebaseUser.email.slice(0, 160),
          photoURL: (firebaseUser.photoURL || '').slice(0, 500),
          penName: displayName,
          bio: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile({
          ...newProfile,
          createdAt: { toDate: () => new Date() } as Timestamp,
          updatedAt: { toDate: () => new Date() } as Timestamp,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  const checkCuratorStatus = useCallback(async (firebaseUser: User): Promise<boolean> => {
    if (
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === CURATOR_EMAIL.toLowerCase()
    ) {
      return true;
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
      return adminSnap.exists();
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setAuthReady(true);
    }, 2000);

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      window.clearTimeout(fallbackTimer);
      setUser(nextUser);
      try {
        if (nextUser) {
          const curator = await checkCuratorStatus(nextUser);
          setIsCurator(curator);
          await syncUserRecord(nextUser);
        } else {
          setIsCurator(false);
          setProfile(null);
        }
      } catch (err) {
        console.error('Auth sync warning:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, [checkCuratorStatus, syncUserRecord]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to complete sign-in.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in did not complete. Please allow the sign-in popup and try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Failed to sign out.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updatePenNameProfile = useCallback(
    async (penName: string, bio: string) => {
      if (!user) return;
      const cleanPen = penName.trim().slice(0, STORY_BOUNDS.penNameMax);
      const cleanBio = bio.trim().slice(0, STORY_BOUNDS.bioMax);
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          penName: cleanPen || profile?.displayName || 'Writer',
          bio: cleanBio,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                penName: cleanPen || prev.displayName,
                bio: cleanBio,
              }
            : prev,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [profile?.displayName, user],
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        isCurator,
        profile,
        authBusy,
        authError,
        signInWithGoogle,
        signOutUser,
        updatePenNameProfile,
        clearAuthError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
