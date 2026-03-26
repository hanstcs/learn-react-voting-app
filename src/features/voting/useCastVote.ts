import { useState } from 'react';
import { castVote as castVoteService } from './votingService';
import type { AuthUser } from '../auth/types';

interface UseCastVoteReturn {
  castVote: (language: string) => Promise<void>;
  isVoting: boolean;
}

export function useCastVote(user: AuthUser | null, userVote: string | null): UseCastVoteReturn {
  const [isVoting, setIsVoting] = useState(false);

  const castVote = async (language: string) => {
    if (!user || language === userVote) return;

    setIsVoting(true);
    try {
      await castVoteService(user.uid, language, userVote ?? undefined);
    } catch (error) {
      console.error('Voting failed', error);
    } finally {
      setIsVoting(false);
    }
  };

  return { castVote, isVoting };
}
