# Programming Language Voting App

A real-time voting application built with **React**, **TypeScript**, **Vite**, and **Firebase** (Auth & Firestore).

This application allows users to sign in via Google and cast their vote for their favorite programming language. Votes are calculated and updated in real-time across all connected clients using Cloud Firestore.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Set up Firebase Configuration:
   Create a `.env.local` or `.env` file in the root directory and add your Firebase credentials (see `.env.example` for the required variables).

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

---

## 📚 Learning Material (For Android Engineers)

This repository serves as a crash course and architectural reference for **Native Android Engineers** transitioning to React. The codebase has been purposefully refactored from a monolithic structure into a Feature-Driven architecture using React Context for Dependency Injection.

We have compiled a "book-style" guide relating these React concepts directly to Android equivalents (Jetpack Compose, Hilt, Clean Architecture, StateFlow, etc.).

**Table of Contents:**
- 📘 [Chapter 0: The Build System & Language](./learning_material/00_build_tools_and_language.md) — Vite vs Gradle, TypeScript vs Kotlin, CSS vs Modifiers.
- 📘 [Chapter 1: React Basics](./learning_material/01_react_for_android_devs.md) — Components, `useState`, `useEffect`, and Custom UI Hooks.
- 📘 [Chapter 2: Architecture and DI](./learning_material/02_architecture_and_di.md) — Feature-Driven vs Clean Architecture, Context API vs Hilt.
- 📘 [Chapter 3: The Voting App Teardown](./learning_material/03_the_voting_app_teardown.md) — Step-by-step decoupling of Firebase from the React UI.
- 📘 [Chapter 4: Firebase Integration](./learning_material/04_firebase_integration.md) — Google Auth, Firestore Real-Time `onSnapshot`, and atomic Transactions.
- 🔭 [What's Next in React Mastery?](./learning_material/whats_next.md) — Future topics like Routing, Forms, RTL Testing, and Performance caching.
