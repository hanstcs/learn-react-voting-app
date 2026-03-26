import { useState } from 'react';
import { useServices } from '../../lib/ServicesContext';
import type { AuthUser } from '../auth/types';

interface UseCastVoteReturn {
  castVote: (language: string) => Promise<void>;
  isVoting: boolean;
}

export function useCastVote(user: AuthUser | null, userVote: string | null): UseCastVoteReturn {
  const { votingService } = useServices();
  const [isVoting, setIsVoting] = useState(false);

  const castVote = async (language: string) => {
    if (!user || language === userVote) return;

    setIsVoting(true);
    try {
      await votingService.castVote(user.uid, language, userVote ?? undefined);
    } catch (error) {
      console.error('Voting failed', error);
    } finally {
      setIsVoting(false);
    }
  };

  return { castVote, isVoting };
}
