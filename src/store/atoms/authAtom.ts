import { atom } from 'recoil';
import type { User } from 'firebase/auth';

export interface AuthAtomState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export const authAtom = atom<AuthAtomState>({
  key: 'authAtom',
  default: {
    user: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  },
  // Firebase User object has internal arrays that Firebase SDK modifies.
  // Freezing them causes "object is not extensible" errors when Firestore
  // tries to register auth token listeners.
  dangerouslyAllowMutability: true,
});
