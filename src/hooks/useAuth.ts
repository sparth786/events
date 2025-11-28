import { useEffect, useCallback } from 'react';
import { useRecoilState } from 'recoil';
import type { User } from 'firebase/auth';
import { authAtom } from '../store/atoms/authAtom';
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOut as firebaseSignOut,
  subscribeToAuthChanges,
} from '../services/firebase/auth';

export const useAuth = () => {
  const [authState, setAuthState] = useRecoilState(authAtom);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user: User | null) => {
      setAuthState({
        user,
        isLoading: false,
        isAuthenticated: !!user,
        error: null,
      });
    });

    return () => unsubscribe();
  }, [setAuthState]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        setAuthState((prev) => ({ ...prev, isLoading: true, error: null }));
        await signInWithEmail(email, password);
      } catch (error) {
        setAuthState((prev) => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Sign in failed',
        }));
        throw error;
      }
    },
    [setAuthState]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      try {
        setAuthState((prev) => ({ ...prev, isLoading: true, error: null }));
        await signUpWithEmail(email, password);
      } catch (error) {
        setAuthState((prev) => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Sign up failed',
        }));
        throw error;
      }
    },
    [setAuthState]
  );

  const signInGoogle = useCallback(async () => {
    try {
      setAuthState((prev) => ({ ...prev, isLoading: true, error: null }));
      await signInWithGoogle();
    } catch (error) {
      setAuthState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Google sign in failed',
      }));
      throw error;
    }
  }, [setAuthState]);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut();
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      });
    } catch (error) {
      setAuthState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Sign out failed',
      }));
      throw error;
    }
  }, [setAuthState]);

  return {
    ...authState,
    signIn,
    signUp,
    signInGoogle,
    signOut,
  };
};
