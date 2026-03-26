# Chapter 1: React Basics for Android Engineers

If you are coming from native Android development (especially Jetpack Compose), you will find React incredibly familiar. React pioneered the declarative paradigm that Jetpack Compose adopted.

Here are the mental models to map Android concepts to React.

## 1. Components (The UI Building Blocks)

**Android:** `@Composable` functions (or traditional `View` / `Fragment`)
**React:** Functional Components

A React component is just a TypeScript function that returns UI. The HTML-like syntax inside is called **JSX** (similar to Compose's Kotlin DSL).

```tsx
// 🟢 Android Compose equivalent
// @Composable
// fun LanguageCard(language: String, isSelected: Boolean, onVote: () -> Unit) { ... }

// 🔵 React
export function LanguageCard({ language, isSelected, onVote }: LanguageCardProps) {
  return (
    <div className={isSelected ? 'selected' : ''}>
      <h2>{language}</h2>
      <button onClick={onVote}>Vote</button>
    </div>
  );
}
```

## 2. State Management (The Data)

**Android:** `remember { mutableStateOf() }` or `StateFlow`
**React:** the `useState` hook

When state changes, the component automatically re-renders (recomposes).

```tsx
// 🟢 Android Compose equivalent
// var isVoting by remember { mutableStateOf(false) }

// 🔵 React
const [isVoting, setIsVoting] = useState(false);

// Usage:
setIsVoting(true); // Triggers a re-render
```

## 3. Side Effects (Background Work & Lifecycle)

**Android:** `LaunchedEffect`, `DisposableEffect`, or `ViewModel` init blocks / Coroutines
**React:** the `useEffect` hook

React components should be "pure" (input props -> output UI). If you need to make a network request, subscribe to a database, or listen to an event, that is a "side effect".

```tsx
// 🟢 Android Compose equivalent
// DisposableEffect(Unit) {
//     val listener = subscribe(...)
//     onDispose { listener.dispose() }
// }

// 🔵 React
useEffect(() => {
  // 1. Do the setup/subscription (runs after the component mounts)
  const unsubscribe = votingService.subscribeToLanguages((data) => {
    setVotes(data);
  });

  // 2. Return a cleanup function (runs when component unmounts)
  return () => {
    unsubscribe(); 
  };
}, []); // Empty dependency array `[]` means "run only once, like init{}"

### The Dependency Array Variants
The second argument to `useEffect` defines exactly *when* the effect should re-run:

- **`[]` (Empty Array):** Runs **exactly once** when the component is first created. Equivalent to an `init {}` block or `LaunchedEffect(Unit)`.
- **`[user, id]` (With Variables):** Runs on first creation, **AND** re-runs any time `user` or `id` changes. The effect is conceptually "bound" to those variables. Equivalent to `LaunchedEffect(user, id)`.
- **No Array at all `useEffect(() => {...})`:** Runs on **every single render** of the component. Equivalent to just putting code directly in a Compose function. *Highly discouraged for network/side-effects, as it triggers infinite loops if state changes inside.*
```

**Dependency Array `[user]`:** If you pass variables into the array at the end of `useEffect`, React will re-run the effect anytime those variables change (similar to `LaunchedEffect(user)`).

## 4. Custom Hooks (Shared Logic)

**Android:** Reusable `@Composable` functions that return `State` or migrating state to a `ViewModel`.
**React:** Custom Hooks (functions starting with `use...`)

### What is a UI Hook?
In Android, a UI component usually binds to a `ViewModel` to get its state (e.g., `val state by viewModel.uiState.collectAsState()`). 

In React, instead of creating a massive class, we create a **Custom Hook**. A custom hook is just a regular TypeScript function that internally uses React hooks (`useState`, `useEffect`) and returns the exact state variables and callbacks the UI needs. It acts exactly like a mini-ViewModel that tightly bounds logic outside the UI tree.

If you look at `useAuth.ts` or `useVotes.ts` in our project, we grouped standard React hooks (`useState`, `useEffect`) into our own reusable logic blocks. 

```tsx
// 1. The Custom Hook (The "ViewModel" Logic)
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    // Hidden subscription logic ...
  }, []);

  const login = async () => { /* Log in logic */ };
  const logout = async () => { /* Log out logic */ };

  // Expose simply what the UI needs to act
  return { user, login, logout };
}

// 2. The Component (The UI)
export function Header() {
  // A custom hook isolates logic from the UI. 
  // The UI just calls `useAuth()` and gets the state without caring HOW it was fetched.
  const { user, login, logout } = useAuth();

  if (!user) return <button onClick={login}>Login</button>;
  return <button onClick={logout}>Logout {user.displayName}</button>;
}
```
