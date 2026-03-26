import { useState } from 'react';
import { doc, runTransaction } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../../lib/firebase';

interface UseCastVoteReturn {
  castVote: (language: string) => Promise<void>;
  isVoting: boolean;
}

export function useCastVote(user: User | null, userVote: string | null): UseCastVoteReturn {
  const [isVoting, setIsVoting] = useState(false);

  const castVote = async (language: string) => {
    if (!user || language === userVote) return;

    setIsVoting(true);
    try {
      await runTransaction(db, async (transaction) => {
        const userVoteRef = doc(db, 'votes', user.uid);
        const langRef = doc(db, 'languages', language);

        const userVoteDoc = await transaction.get(userVoteRef);
        const langDoc = await transaction.get(langRef);

        // Decrement old language count
        if (userVoteDoc.exists()) {
          const oldLanguage = userVoteDoc.data().language;
          const oldLangRef = doc(db, 'languages', oldLanguage);
          const oldLangDoc = await transaction.get(oldLangRef);
          if (oldLangDoc.exists()) {
            transaction.update(oldLangRef, {
              count: (oldLangDoc.data().count || 1) - 1,
            });
          }
        }

        // Increment or create new language count
        if (!langDoc.exists()) {
          transaction.set(langRef, { count: 1 });
        } else {
          transaction.update(langRef, { count: (langDoc.data().count || 0) + 1 });
        }

        // Record the user's vote
        transaction.set(userVoteRef, { language, timestamp: new Date() });
      });
    } catch (error) {
      console.error('Voting failed', error);
    } finally {
      setIsVoting(false);
    }
  };

  return { castVote, isVoting };
}
