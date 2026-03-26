# Chapter 0: The Build System & Language

Before diving into React components, it's crucial to understand the foundation of the project. If you are coming from Android, you are used to Kotlin, Gradle, and XML/Compose Modifiers. Here is how the web/React ecosystem maps to those concepts.

## 1. The Language: TypeScript vs Kotlin

**Android:** Kotlin
**React:** TypeScript (TS)

While React *can* be written in plain JavaScript, modern React apps are almost exclusively written in TypeScript. If you love Kotlin's type safety, you will feel right at home with TypeScript. 

TypeScript is a superset of JavaScript that adds static typing. It is compiled (or "transpiled") away before running in the browser.

**Familiar Kotlin features available in TypeScript:**
- **Null Safety/Optional Chaining:** `user?.name` works exactly the same.
- **Null Coalescing:** `user?.name ?? "Guest"` (Similar to Kotlin's `?: "Guest"`).
- **Interfaces & Types:** `interface User { id: string }`.
- **Type Inference:** `let count = 0;` (TS knows this is a `number`).
- **Generics:** `useState<User | null>(null)`.

**Key Difference:** Structural vs Nominal Typing. In Kotlin, if class A and class B have the exact same fields, they are different types. In TypeScript, if interface A and interface B have the exact same shape, you can pass A into a function expecting B (Structural Typing).

## 2. The Build System: Vite vs Gradle

**Android:** Gradle (build system) + Android Studio (emulator & hot reload)
**React:** Vite (Node.js ecosystem)

Historically, React apps used `Create React App` and `Webpack`. Today, **Vite** is the industry standard.

Vite does two amazing things:
1. **Lightning Fast HMR (Hot Module Replacement):** When you save a file, Vite updates that specific component in the browser in milliseconds without a full page reload, dropping zero state. It is vastly faster and more reliable than Android Studio's "Apply Changes".
2. **Bundling:** When you run `npm run build`, Vite takes all your TypeScript, JSX, and CSS, minifies it, chunks it, and spits out pure HTML/JS/CSS ready to be hosted on Firebase Hosting or Vercel.

**Equivalents:**
- `build.gradle.kts` ➔ `package.json` (defines dependencies like `"firebase": "^12.11.0"`) and `vite.config.ts` (defines build plugins).
- `gradlew assembleDebug` ➔ `npm run dev` (starts the local dev server).
- `gradlew assembleRelease` ➔ `npm run build` (creates the optimized production folder `/dist`).

## 3. Styling: CSS vs Compose Modifiers

**Android:** Compose `Modifier.padding(16.dp)` or XML `<TextView android:padding="16dp" />`
**React:** CSS (`App.css`, `index.css`) + `className`

In this project, we used **Vanilla CSS**. We define classes in CSS files and apply them using the `className` prop in React (`class` is a reserved keyword in JS).

```css
/* App.css */
.primary-btn {
  background: #aa3bff;
  border-radius: 8px;
}
```
```tsx
// App.tsx
import './App.css'; // Importing the CSS file tells Vite to bundle it

<button className="primary-btn">Vote</button>
```

*(Note: Many modern React apps use utility frameworks like **TailwindCSS**, which maps much closer to Compose Modifiers by applying styles directly on the element via tiny utility classes like `<div className="bg-blue-500 p-4 rounded" />`)*
