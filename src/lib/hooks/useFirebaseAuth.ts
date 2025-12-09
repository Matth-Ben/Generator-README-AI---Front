'use client';

import { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';
import { AuthUser } from '@/lib/types/auth';

/**
 * Custom hook for managing Firebase Authentication
 * Usage: const { user, loading, login, signup, logout } = useFirebaseAuth();
 */
export function useFirebaseAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User is signed in
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
          createdAt: new Date(firebaseUser.metadata.creationTime || 0),
        });
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  /**
   * Sign up with email and password
   */
  const signup = async (email: string, password: string): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      // User state will be updated by onAuthStateChanged
      console.log('Signup successful:', result.user.uid);
    } catch (err: unknown) {
      const errorMessage = (err as Error).message || 'An error occurred during signup';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign in with email and password
   */
  const login = async (email: string, password: string): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      // User state will be updated by onAuthStateChanged
      console.log('Login successful:', result.user.uid);
    } catch (err: unknown) {
      const errorMessage = (err as Error).message || 'An error occurred during login';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign out
   */
  const logout = async (): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      await signOut(auth);
      // User state will be updated by onAuthStateChanged
      console.log('Logout successful');
    } catch (err: unknown) {
      const errorMessage = (err as Error).message || 'An error occurred during logout';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Clear error message
   */
  const clearError = () => setError(null);

  /**
   * Get current ID token for API calls
   */
  const getIdToken = async (): Promise<string | null> => {
    if (!user) return null;
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) return null;
      return await firebaseUser.getIdToken();
    } catch (err) {
      console.error('Error getting ID token:', err);
      return null;
    }
  };

  /**
   * Sign in with Google
   */
  const loginWithGoogle = async (): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      console.log('Google login successful:', result.user.uid);
    } catch (err: unknown) {
      const errorMessage = (err as Error).message || 'An error occurred during Google login';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign up with Google
   */
  const signupWithGoogle = async (): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      console.log('Google signup successful:', result.user.uid);
    } catch (err: unknown) {
      const errorMessage = (err as Error).message || 'An error occurred during Google signup';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    clearError,
    getIdToken,
    loginWithGoogle,
    signupWithGoogle,
  };
}

