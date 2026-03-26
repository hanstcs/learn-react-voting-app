# Tech Debt

## Feature-Driven Architecture — Known Limitations

Adopted in the v1 refactor (2026-03-26). Items to revisit in a future iteration.

### 1. Firebase leaks directly into feature hooks

**Location:** `src/features/auth/useAuth.ts`, `src/features/voting/useVotes.ts`, `src/features/voting/useCastVote.ts`

Firebase SDK calls (`onAuthStateChanged`, `runTransaction`, `onSnapshot`) live directly inside React hooks. There is no abstraction layer between the hooks and the Firebase SDK.

**Risk:** If Firebase is ever swapped (e.g. for a REST API, Supabase, or a mock in tests), every hook must be rewritten.

**Future fix:** Introduce a thin service layer (e.g. `src/features/voting/votingService.ts`) that owns all Firestore calls. Hooks consume the service, not Firestore directly. This is a step toward Clean Architecture without the full interface overhead.

---

### 2. Features can silently couple to each other

**Location:** `src/App.tsx` and any future feature that imports from another feature's folder.

Feature-driven architecture relies on the convention that features are self-contained. There is no enforced boundary preventing `features/voting` from importing from `features/auth` (or vice versa).

**Risk:** Cross-feature imports create hidden coupling that makes features hard to move, test, or remove independently.

**Future fix:** Add an ESLint rule (e.g. `eslint-plugin-import` boundaries or a custom rule) to enforce that features only import from `src/lib/` and `src/components/`, not from each other's internals.

---

### 3. Less testable than full Clean Architecture

**Location:** All hooks under `src/features/`

Because hooks call Firebase directly, unit tests require either a real Firebase project or a Firebase emulator setup. There is no mock-friendly interface to inject.

**Future fix:** Extract service functions as described in item #1, then inject them as parameters or via React Context to enable easy unit testing with mocked implementations.
