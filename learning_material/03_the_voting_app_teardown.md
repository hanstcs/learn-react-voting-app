# Chapter 3: The Voting App Teardown

Let's walk through how exactly the concepts from Chapters 1 & 2 were applied to transform our Voting App from a monolith into a scalable architecture.

## Phase 1: The Monolith (`App.tsx` originally)

We started with a 154-line `App.tsx` file. It was doing everything:
1. Holding UI state (`useState` for loading, votes, user).
2. Initiating Firebase auth and Firestore queries (`useEffect`).
3. Running raw Firestore transactions directly on button clicks (`handleVote`).
4. Rendering the entire DOM.

**Equivalent Android Anti-Pattern:** A massive `MainActivity.kt` that instantiates Retrofit, runs Coroutines, manages state, and defines a massive Compose tree all in one file.

## Phase 2: Domain Types & Services (`types.ts`, `*Service.ts`)

We separated "what" from "how".

We added `types.ts` defining `AuthUser`, `VoteCount`, and `UserVoteRecord`. These are vanilla TypeScript objects.

We built `votingService.ts` to encapsulate Firestore:
```typescript
// votingService.ts
export function subscribeToLanguages(callback: (votes: VoteCount[]) => void) {
  return onSnapshot(collection(db, 'languages'), (snapshot) => {
    // ⚠️ Crucial: We map the raw Firebase snapshot to our clean Domain type
    const mappedToDomain = snapshot.docs.map(doc => ({ ... }));
    callback(mappedToDomain);
  });
}
```

## Phase 3: The Hooks Layer (`useVotes.ts`, `useAuth.ts`)

We needed to bridge the Services to the UI state. Custom hooks act very similar to a `ViewModel` connecting to a `Repository`.

```typescript
// useVotes.ts
export function useVotes() {
  // 1. Grab dependencies from DI
  const { votingService } = useServices(); 
  
  // 2. Set up state to drive the UI
  const [votes, setVotes] = useState({});

  // 3. Connect the service to the state
  useEffect(() => {
    return votingService.subscribeToLanguages((newData) => {
      setVotes(newData);
    });
  }, [votingService]);

  return { votes };
}
```

## Phase 4: Dependency Injection (`ServicesContext.tsx`)

We used React Context to bundle our services. 

```tsx
// ServicesContext.tsx
const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ children, authService, votingService }) {
  return (
    <ServicesContext.Provider value={{ authService, votingService }}>
      {children}
    </ServicesContext.Provider>
  );
}
```

**How Context Creation Works:**
`createContext` creates two linked pieces: a **Provider** (which broadcasts the data) and a **Consumer** hook (`useContext`) that reads whichever broadcast is nearest above it.

This operates almost identically to an Android `CompositionLocal` combined with `CompositionLocalProvider`.

```mermaid
classDiagram
    class ServicesContext {
        +Provider(value: Services)
        +Consumer
    }
    
    class ServicesProvider {
        <<React Component>>
        +authService: AuthService
        +votingService: VotingService
        Returns: ServicesContext.Provider wrapping App
    }
    
    class useServices {
        <<Custom Hook>>
        Calls useContext(ServicesContext)
        Throws if no Provider found
        Returns: Services Object
    }
    
    ServicesProvider --> ServicesContext : "Creates the Value"
    useServices --> ServicesContext : "Reads the Value"
```

Now, any component wrapped by `<ServicesProvider>` can call `useServices()` and magically receive the implementations.

## Phase 5: The Thin Orchestrator (`App.tsx` finally)

Once we moved the logic to hooks and the UI to components like `LanguageCard`, `App.tsx` became incredibly simple. It just asks the hooks for state, and passes that state down to dummy UI components.

```tsx
// App.tsx
function App() {
  const { user } = useAuth();
  const { votes, userVote } = useVotes(user);
  const { castVote, isVoting } = useCastVote(user, userVote);

  return (
    <main>
       <Header user={user} />
       <LanguageCard voteCount={votes['Python']} onVote={castVote} />
    </main>
  );
}
```
