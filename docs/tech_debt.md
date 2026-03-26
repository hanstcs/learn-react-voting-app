# Tech Debt

## Feature-Driven Architecture — Known Limitations

Adopted in the v1 refactor (2026-03-26). Items to revisit in a future iteration.

### ~~1. Firebase leaks directly into feature hooks~~ ✅ RESOLVED (2026-03-26)

**Resolution:** Introduced `authService.ts` and `votingService.ts`. Each service:
- Is the **sole owner** of Firebase SDK imports for its feature
- **Maps Firebase types → domain types** (`User → AuthUser`, Firestore snapshots → `VoteCount[]` / `UserVoteRecord`) before invoking callbacks
- Hooks (`useAuth`, `useVotes`, `useCastVote`) and components (`Header`) now have **zero Firebase SDK imports**

---

### 2. Features can silently couple to each other

**Location:** `src/App.tsx` and any future feature that imports from another feature's folder.

Feature-driven architecture relies on the convention that features are self-contained. There is no enforced boundary preventing `features/voting` from importing from `features/auth` (or vice versa).

**Risk:** Cross-feature imports create hidden coupling that makes features hard to move, test, or remove independently.

**Future fix:** Add an ESLint rule (e.g. `eslint-plugin-import` boundaries or a custom rule) to enforce that features only import from `src/lib/` and `src/components/`, not from each other's internals.

---

### 3. Less testable than full Clean Architecture — ⚡ PARTIALLY RESOLVED

**Location:** All hooks under `src/features/`

Because hooks call Firebase directly, unit tests require either a real Firebase project or a Firebase emulator setup. There is no mock-friendly interface to inject.

**Partial resolution (2026-03-26):** With the service layer in place, services can be mocked at the module level (e.g. `vi.mock('./votingService')`). Hooks are now testable without a real Firebase connection.

**Remaining gap:** There is no dependency injection (DI) mechanism — mocking still requires module-level stubbing in test files, not runtime injection.

**Future fix:** If strict DI is needed, inject services via React Context or function parameters.
