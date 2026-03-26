import { useState, useEffect } from 'react';
import { subscribeToAuthState, signInWithGoogle, signOut } from './authService';
import type { AuthUser } from './types';

interface UseAuthReturn {
  user: AuthUser | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    return subscribeToAuthState(setUser);
  }, []);

  const login = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const logout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  return { user, login, logout };
}
