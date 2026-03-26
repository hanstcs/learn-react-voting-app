# Chapter 2: Arcitecture and Dependency Injection

Building a large React app requires structural discipline, much like scaling an Android app. 

## 1. Feature-Driven Architecture

**Android:** Feature Modules / Package by Feature
**React:** Feature-Driven Folders

In traditional Clean Architecture, you group by layer (`data/`, `domain/`, `presentation/`). While great for massive enterprise apps, it often creates friction in UI-heavy frameworks like React.

Instead, we used **Feature-Driven Architecture**. Everything related to a distinct slice of the app lives in one place.

**Android Clean Architecture Equivalent:**
```
com.example.app/
├── data/
│   ├── auth/AuthRepositoryImpl.kt
│   └── voting/VotingRepositoryImpl.kt
├── domain/
│   ├── auth/AuthRepository.kt
│   └── voting/VotingRepository.kt
└── presentation/
    ├── auth/LoginViewModel.kt
    └── voting/VotingFragment.kt
```

**Our Feature-Driven React structure:**
```
src/
├── features/
│   ├── auth/          <-- Everything to handle logins
│   │   ├── types.ts
│   │   ├── authService.ts
│   │   ├── useAuth.ts
│   │   └── Header.tsx
│   └── voting/        <-- Everything to handle casting votes
│       ├── types.ts
│       ├── votingService.ts
│       ├── useVotes.ts
│       └── LanguageCard.tsx
```
**The Rule:** A feature should expose an API to the rest of the app, but its internal details remain private.

## 2. Abstractions: Preventing Tech Leaks

**Android:** Repositories hiding Retrofit/Room behind Domain Models.
**React:** Services hiding Firebase behind Domain Models.

Initially, our React hooks imported Firebase SDKs directly. This meant our UI layer was tightly coupled to our backend infrastructure.

**The Fix:** We created `authService.ts` and `votingService.ts`. 

**Before (Monolith - Firebase leaks directly into UI):**
```tsx
// App.tsx
import { onAuthStateChanged } from 'firebase/auth'; // ❌ UI knows about Firebase

export function App() {
  const [user, setUser] = useState(null);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  // ...
}
```

**After (Services - Firebase fully encapsulated):**
```tsx
// authService.ts
import { onAuthStateChanged } from 'firebase/auth'; // ✅ Only service knows Firebase

export function subscribeToAuthState(cb: (user: AuthUser) => void) {
  return onAuthStateChanged(auth, cb); // Translates Firebase User to Domain AuthUser
}

// useAuth.ts (The UI Hook)
import { subscribeToAuthState } from './authService'; // ✅ UI imports clean service function

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  useEffect(() => subscribeToAuthState(setUser), []);
  // ...
}
```

- They are the *only* files allowed to import `firebase/*`.
- They fetch data, but **map the Firebase types to our domain types** (`AuthUser`, `VoteCount`) before handing them back to the UI.
- The UI hooks (`useVotes`, `useAuth`) now know nothing about Firebase.

## 3. Dependency Injection (React Context)

**Android:** Hilt, Dagger, or Koin
**React:** React Context API

In Android, if a Fragment needs a Repository, you inject it via `@Inject` or a ViewModel factory. In React, we inject dependencies using **Context**.

**The Problem:** If `useVotes` imports `votingService.ts` directly, testing `useVotes` requires a literal internet connection to Firebase, or complex and brittle file-mocking like Jest's `jest.mock()`.

**The Solution:**
1. **The Contract:** We define standard TypeScript interfaces (`VotingService` interface).
2. **The Provider:** A component `<ServicesProvider>` sitting at the root of the app (`main.tsx`) that holds the real, production instances.

<hr>

**Why sit at the root?**
React Context flows *downwards*. A component can only read Context from a Provider that is structurally *above* it in the UI tree. By wrapping `<App />` (the very top of our app) inside the Provider, we guarantee that *every* component inside the app has access to the dependencies, similar to how an `#Application` class holds global Hilt bindings.

3. **The Consumer:** Hooks call `useServices()` to ask the React tree, *"Hey, what services are provided above me?"*

```mermaid
graph TD
    A[main.tsx: ServicesProvider] -->|Provides authService, votingService| B(App)
    B --> C(Header)
    B --> D(LanguageCard)
    
    C -.->|Calls useAuth -> useServices| A
    D -.->|Calls useCastVote -> useServices| A
    
    style A fill:#4CAF50,stroke:#388E3C,color:#fff
    style C fill:#2196F3,stroke:#1976D2,color:#fff
    style D fill:#2196F3,stroke:#1976D2,color:#fff
```

```tsx
// Inside main.tsx (Production)
<ServicesProvider authService={realAuth} votingService={realVoting}>
  <App />
</ServicesProvider>

// Inside a Test File (Mocking)
<ServicesProvider authService={mockAuth} votingService={mockVoting}>
  <LanguageCard />
</ServicesProvider>
```

This is classic **Inversion of Control**. The component doesn't hardcode its dependency; it receives it from its parent environment.
