import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type User,
  type UserCredential,
  type ConfirmationResult,
} from 'firebase/auth';
import { auth, getAuthInstance } from './config';

const googleProvider = new GoogleAuthProvider();

export const signInWithEmail = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const signUpWithEmail = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const signInWithGoogle = async (): Promise<UserCredential> => {
  return signInWithPopup(auth, googleProvider);
};

export const signOut = async (): Promise<void> => {
  return firebaseSignOut(auth);
};

export const subscribeToAuthChanges = (
  callback: (user: User | null) => void
): (() => void) => {
  return onAuthStateChanged(auth, callback);
};

export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

// Phone Authentication
// Use window object to persist RecaptchaVerifier across hot reloads
declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier | null;
    recaptchaWidgetId: number | null;
  }
}

export const setupRecaptcha = (containerId: string): RecaptchaVerifier => {
  // Clean up existing verifier if any
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {
      // Ignore cleanup errors
    }
    window.recaptchaVerifier = null;
  }

  // Clear the container
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = '';
  }

  // Get a fresh auth instance to avoid _canInitEmulator error after page refresh
  const freshAuth = getAuthInstance();

  // Create new RecaptchaVerifier
  window.recaptchaVerifier = new RecaptchaVerifier(freshAuth, containerId, {
    size: 'invisible',
    callback: () => {
      // reCAPTCHA solved
    },
    'expired-callback': () => {
      // Reset reCAPTCHA
      cleanupRecaptcha();
    }
  });

  return window.recaptchaVerifier;
};

export const sendPhoneVerification = async (
  phoneNumber: string,
  appVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> => {
  // Use fresh auth instance to avoid _canInitEmulator error
  const freshAuth = getAuthInstance();
  return signInWithPhoneNumber(freshAuth, phoneNumber, appVerifier);
};

export const verifyPhoneCode = async (
  confirmationResult: ConfirmationResult,
  code: string
): Promise<UserCredential> => {
  return confirmationResult.confirm(code);
};

export const cleanupRecaptcha = (): void => {
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {
      // Ignore cleanup errors
    }
    window.recaptchaVerifier = null;
  }
};

