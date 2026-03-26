# Tech Debt

## Feature-Driven Architecture — Known Limitations

Adopted in the v1 refactor (2026-03-26). Items to revisit in a future iteration.

### ~~1. Firebase leaks directly into feature hooks~~ ✅ RESOLVED (2026-03-26)

**Resolution:** Introduced `authService.ts` and `votingService.ts`. Each service:
- Is the **sole owner** of Firebase SDK imports for its feature
- **Maps Firebase types → domain types** (`User → AuthUser`, Firestore snapshots → `VoteCount[]` / `UserVoteRecord`) before invoking callbacks
- Hooks (`useAuth`, `useVotes`, `useCastVote`) and components (`Header`) now have **zero Firebase SDK imports**

---

### 2. Features can silently couple to each other — 🚫 DEFERRED

**Location:** `src/App.tsx` and any future feature that imports from another feature's folder.

Feature-driven architecture relies on the convention that features are self-contained. There is no enforced boundary preventing cross-feature imports.

**Decision (2026-03-26):** Not worth the ESLint config overhead at the current scale. Revisit if the project grows beyond 4–5 features.

---

### ~~3. Less testable than full Clean Architecture~~ ✅ RESOLVED (2026-03-26)

**Resolution:** Introduced React Context DI via `src/lib/ServicesContext.tsx`:
- Defines `AuthService` and `VotingService` **TypeScript contracts**
- `ServicesProvider` wraps the app in `main.tsx`, injecting real implementations by default
- Accepts optional `authService` / `votingService` props for **runtime mock injection in tests**
- All hooks (`useAuth`, `useVotes`, `useCastVote`) consume services via `useServices()` — **zero direct service imports**

**Testing pattern unlocked:**
```tsx
<ServicesProvider authService={mockAuthService} votingService={mockVotingService}>
  <ComponentUnderTest />
</ServicesProvider>
```
