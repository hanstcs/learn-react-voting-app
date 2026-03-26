import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { AuthUser } from '../features/auth/types';
import type { VoteCount, UserVoteRecord } from '../features/voting/types';
import * as defaultAuthService from '../features/auth/authService';
import * as defaultVotingService from '../features/voting/votingService';

// ─── Service Contracts ────────────────────────────────────────────────────────

export interface AuthService {
  subscribeToAuthState(cb: (user: AuthUser | null) => void): () => void;
  signInWithGoogle(): Promise<void>;
  signOut(): Promise<void>;
}

export interface VotingService {
  subscribeToLanguages(cb: (votes: VoteCount[]) => void): () => void;
  subscribeToUserVote(uid: string, cb: (vote: UserVoteRecord | null) => void): () => void;
  castVote(uid: string, language: string, previous?: string): Promise<void>;
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface Services {
  authService: AuthService;
  votingService: VotingService;
}

const ServicesContext = createContext<Services | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

interface ServicesProviderProps {
  children: ReactNode;
  authService?: AuthService;
  votingService?: VotingService;
}

export function ServicesProvider({
  children,
  authService = defaultAuthService,
  votingService = defaultVotingService,
}: ServicesProviderProps) {
  return (
    <ServicesContext.Provider value={{ authService, votingService }}>
      {children}
    </ServicesContext.Provider>
  );
}

// ─── Consumer Hook ────────────────────────────────────────────────────────────

export function useServices(): Services {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('useServices must be used within a ServicesProvider');
  return ctx;
}
