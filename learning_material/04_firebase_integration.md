# Chapter 4: Firebase Integration

Firebase is Google's Backend-as-a-Service, famously straightforward for accelerating development. Our application utilizes two of its most prominent services: **Firebase Auth** and **Cloud Firestore**.

## 1. Firebase Authentication
Firebase Auth drastically simplifies user management. Instead of writing our own backend to issue JWTs or handle passwords, we used the Google Auth Provider.

**Android Equivalent:** Using Google Sign-In SDK (`GoogleSignIn.getClient()`) combined with Firebase Auth.

```typescript
// authService.ts
export async function signInWithGoogle(): Promise<void> {
  // Triggers a native window popup to select a Google account.
  // Once selected, Firebase handles the tokens inherently.
  await signInWithPopup(auth, googleProvider);
}
```

Firebase holds a persistent token in the browser's IndexedDB. When the page reloads, Firebase auto-restores the session, triggering our state observer:

```typescript
// Triggers immediately with the current user, or whenever they sign in/out
onAuthStateChanged(auth, (firebaseUser) => {
  callback(firebaseUser ? mapToAuthUser(firebaseUser) : null);
});
```

## 2. Cloud Firestore (Real-Time Database)
Cloud Firestore is a NoSQL document database. Data is stored in collections (`languages/`, `votes/`). Unlike a REST API, Firestore keeps a persistent WebSockets connection to push updates instantly.

**Android Equivalent:** Room + Kotlin `Flow` reflecting immediate database changes.

### Snapshot Listeners
Instead of fetching data once, we subscribe to `onSnapshot()`. Every time any client modifies a document in the collection, Firestore pushes the new snapshot to us, triggering a React re-render automatically.

```typescript
// votingService.ts
export function subscribeToLanguages(callback: (votes: VoteCount[]) => void) {
  // Listens to the entire "languages" collection
  return onSnapshot(collection(db, 'languages'), (snapshot) => {
    const mapped = snapshot.docs.map(doc => ({ 
      language: doc.id, 
      count: doc.data().count 
    }));
    callback(mapped);
  });
}
```

### Complex Writes with Transactions
Voting creates an architectural risk known as a **race condition**. 
If two users vote at identical milliseconds, and the tally is `1`:
1. User A reads `1`.
2. User B reads `1`.
3. User A writes `2`.
4. User B writes `2`.
*(They overrode each other, and we lost a vote!)*

To prevent this, we used **Firestore Transactions**. A transaction guarantees atomic execution: it locks the document while reading and writing.

```typescript
export async function castVote(uid, language) {
  await runTransaction(db, async (transaction) => {
    const langRef = doc(db, 'languages', language);
    const langDoc = await transaction.get(langRef);

    // If another user incremented the count WHILST this code was running, 
    // Firestore aborts this transaction and safely restarts it with the new value.
    const newCount = (langDoc.exists() ? langDoc.data().count : 0) + 1;
    
    transaction.set(langRef, { count: newCount }, { merge: true });
  });
}
```
This guarantees our vote counts are permanently 100% accurate, even during massive traffic spikes.
