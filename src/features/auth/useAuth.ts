import { useState, useEffect } from 'react';
import { useServices } from '../../lib/ServicesContext';
import type { AuthUser } from './types';

interface UseAuthReturn {
  user: AuthUser | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const { authService } = useServices();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    return authService.subscribeToAuthState(setUser);
  }, [authService]);

  const login = async () => {
    try {
      await authService.signInWithGoogle();
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const logout = async () => {
    try {
      await authService.signOut();
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  return { user, login, logout };
}
