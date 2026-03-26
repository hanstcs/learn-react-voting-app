import {
  doc,
  collection,
  onSnapshot,
  runTransaction,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { VoteCount, UserVoteRecord } from './types';

export function subscribeToLanguages(
  callback: (votes: VoteCount[]) => void
): () => void {
  return onSnapshot(collection(db, 'languages'), (snapshot) => {
    const votes: VoteCount[] = snapshot.docs.map((d) => ({
      language: d.id,
      count: d.data().count ?? 0,
    }));
    callback(votes);
  });
}

export function subscribeToUserVote(
  uid: string,
  callback: (vote: UserVoteRecord | null) => void
): () => void {
  const voteRef = doc(db, 'votes', uid);
  return onSnapshot(voteRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback(null);
      return;
    }
    const data = snapshot.data();
    callback({
      language: data.language,
      timestamp: data.timestamp?.toDate?.() ?? new Date(),
    });
  });
}

export async function castVote(
  uid: string,
  language: string,
  previousLanguage?: string
): Promise<void> {
  await runTransaction(db, async (transaction) => {
    const userVoteRef = doc(db, 'votes', uid);
    const langRef = doc(db, 'languages', language);
    const langDoc = await transaction.get(langRef);

    // Decrement old language count
    if (previousLanguage) {
      const oldLangRef = doc(db, 'languages', previousLanguage);
      const oldLangDoc = await transaction.get(oldLangRef);
      if (oldLangDoc.exists()) {
        transaction.update(oldLangRef, {
          count: (oldLangDoc.data().count ?? 1) - 1,
        });
      }
    }

    // Increment or create new language count
    if (!langDoc.exists()) {
      transaction.set(langRef, { count: 1 });
    } else {
      transaction.update(langRef, { count: (langDoc.data().count ?? 0) + 1 });
    }

    // Record the user's vote
    transaction.set(userVoteRef, { language, timestamp: new Date() });
  });
}
