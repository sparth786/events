import type { User } from 'firebase/auth';

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface AuthFormData {
  email: string;
  password: string;
  confirmPassword?: string;
}

