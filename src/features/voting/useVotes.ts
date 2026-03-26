import { useState, useEffect } from 'react';
import { useServices } from '../../lib/ServicesContext';
import type { AuthUser } from '../auth/types';

interface UseVotesReturn {
  votes: Record<string, number>;
  userVote: string | null;
  loading: boolean;
}

export function useVotes(user: AuthUser | null): UseVotesReturn {
  const { votingService } = useServices();
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return votingService.subscribeToLanguages((voteCounts) => {
      const map: Record<string, number> = {};
      voteCounts.forEach(({ language, count }) => {
        map[language] = count;
      });
      setVotes(map);
      setLoading(false);
    });
  }, [votingService]);

  useEffect(() => {
    if (!user) {
      setUserVote(null);
      return;
    }
    return votingService.subscribeToUserVote(user.uid, (record) => {
      setUserVote(record ? record.language : null);
    });
  }, [user, votingService]);

  return { votes, userVote, loading };
}
