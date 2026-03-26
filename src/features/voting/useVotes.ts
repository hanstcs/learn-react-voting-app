import { useState, useEffect } from 'react';
import { subscribeToLanguages, subscribeToUserVote } from './votingService';
import type { AuthUser } from '../auth/types';

interface UseVotesReturn {
  votes: Record<string, number>;
  userVote: string | null;
  loading: boolean;
}

export function useVotes(user: AuthUser | null): UseVotesReturn {
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Subscribe to real-time language vote counts
  useEffect(() => {
    return subscribeToLanguages((voteCounts) => {
      const map: Record<string, number> = {};
      voteCounts.forEach(({ language, count }) => {
        map[language] = count;
      });
      setVotes(map);
      setLoading(false);
    });
  }, []);

  // Subscribe to the current user's vote
  useEffect(() => {
    if (!user) {
      setUserVote(null);
      return;
    }
    return subscribeToUserVote(user.uid, (record) => {
      setUserVote(record ? record.language : null);
    });
  }, [user]);

  return { votes, userVote, loading };
}
