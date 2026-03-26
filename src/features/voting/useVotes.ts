import { useState, useEffect } from 'react';
import { doc, onSnapshot, collection } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../../lib/firebase';
import type { Language } from './types';

interface UseVotesReturn {
  votes: Record<string, number>;
  userVote: string | null;
  loading: boolean;
}

export function useVotes(user: User | null): UseVotesReturn {
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Subscribe to real-time language vote counts
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'languages'), (snapshot) => {
      const newVotes: Record<string, number> = {};
      snapshot.forEach((doc) => {
        newVotes[doc.id] = (doc.data() as Language & { count: number }).count || 0;
      });
      setVotes(newVotes);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Subscribe to the current user's vote
  useEffect(() => {
    if (!user) {
      setUserVote(null);
      return;
    }
    const voteRef = doc(db, 'votes', user.uid);
    const unsubscribe = onSnapshot(voteRef, (snapshot) => {
      setUserVote(snapshot.exists() ? snapshot.data().language : null);
    });
    return unsubscribe;
  }, [user]);

  return { votes, userVote, loading };
}
