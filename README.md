# Expense Tracker (TypeScript)

A full Expo app in TypeScript: email/password auth, expense CRUD,
categories, and a monthly spending pie chart — Firebase Firestore +
NativeWind (Tailwind).

Built on **Expo SDK 54** (React Native 0.81.5) for good Expo Go
compatibility. Every dependency is pinned to versions verified to work
together, and the whole project passes `tsc --noEmit` with zero errors.

## 1. Install dependencies
```bash
cd expense-tracker
npm install --legacy-peer-deps
```
(`--legacy-peer-deps` is needed because react-navigation's peer ranges are
written for a newer react-native-screens than SDK 54 ships — the pinned
versions here are the correct, tested combination regardless.)

## 2. Make sure Expo Go matches
Expo Go on your phone needs to support SDK 54. If it doesn't connect,
check your Expo Go version (Profile tab lists supported SDKs), or run in
an emulator instead, or ask me to rebuild pinned to whatever SDK you have.

## 3. Add your Firebase keys
Copy your `.env` file into this folder (or fill in `.env.example` and
rename it to `.env`):

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

## 4. Firebase Console setup
**Enable Email/Password auth:**
Firebase Console → Authentication → Sign-in method → enable "Email/Password".

**Firestore security rules** — each user should only read/write their own
expenses. Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /expenses/{expenseId} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

**Composite index:** the expenses query filters by `userId` and orders by
`date`, which needs a composite index. The first time the Home screen
loads, check your terminal — Firestore prints a direct link to auto-create
it if missing. Click it, wait about a minute, done.

## 5. Run it
```bash
npx expo start -c
```
Scan the QR code with Expo Go, or press `a` / `i` for an emulator.

## Type checking
```bash
npx tsc --noEmit
```

## Project structure
```
App.tsx                        — root, wires up AuthProvider + navigation
index.ts                       — Expo entry point (auto-generated, don't touch)
babel.config.js                — NativeWind babel setup
metro.config.js                — NativeWind metro setup
tailwind.config.js             — Tailwind theme (colors, content paths)
global.css                     — Tailwind directives
global.d.ts                    — lets TS accept `import './global.css'`
nativewind-env.d.ts            — adds the `className` prop to RN components
src/
  types.ts                     — shared types: Expense, Category, nav param lists
  services/firebaseConfig.ts   — Firebase init (reads .env)
  services/expenseService.ts   — Firestore CRUD + categories list
  context/AuthContext.tsx      — auth state, signUp/signIn/logout
  navigation/AppNavigator.tsx  — auth stack vs main tabs (fully typed)
  screens/LoginScreen.tsx
  screens/SignupScreen.tsx
  screens/HomeScreen.tsx       — expense list + month total
  screens/AddExpenseScreen.tsx — add/edit form
  screens/SummaryScreen.tsx    — pie chart + category breakdown
  components/ExpenseItem.tsx   — list row
```

## What's in v1
- Email/password auth, session persists via AsyncStorage
- Add / edit / delete expenses (amount, category, note)
- 7 categories: Food, Transport, Shopping, Bills, Entertainment, Health, Other
- Home: real-time list + current month total
- Summary: pie chart + breakdown by category for the month
- Fully typed: navigation params, Firestore documents, component props

## Troubleshooting
- **"Project is incompatible with this version of Expo Go"** → this SDK 54
  build needs an Expo Go app that supports SDK 54. Check your Expo Go's
  supported SDK list under Profile, or use an emulator, or ask me to
  rebuild pinned to a different SDK.
- **ENOENT scandir .../assets/images** → this bundle includes an
  `assets/images/` folder with copies of the icons as a safety net.
- **Cannot find module 'react-native-worklets/plugin'** → NativeWind's
  babel plugin unconditionally requires `react-native-worklets/plugin`
  regardless of which Reanimated version you use. This bundle includes
  `react-native-reanimated@4.0.3` + `react-native-worklets@0.4.0` (an
  early Reanimated 4 release that still supports RN 0.81), plus
  `"newArchEnabled": true` in `app.json` since Reanimated 4 requires the
  New Architecture.
- **`getReactNativePersistence` TypeScript error** → there's a `@ts-ignore`
  on that import in `firebaseConfig.ts`. This is a long-standing, known
  false positive in Firebase's published type definitions — the function
  exists and works fine in the React Native build at runtime, it's just
  missing from the public `.d.ts` files. Safe to ignore.

- **"expected dynamic type 'boolean', but had type 'string'" crash on
  launch** → this is a known regression in `react-native-screens` 4.17.0
  through 4.19.x on Expo SDK 54 (confirmed by the maintainers:
  github.com/software-mansion/react-native-screens/issues/3470). This
  bundle pins the exact version `4.16.0` (the last known-good release, not
  a `^4.16.0` range) so `npm install` can't silently upgrade back into the
  broken range. If you ever bump packages and this resurfaces, re-pin
  `react-native-screens` to exactly `4.16.0` until upstream ships a fix.

## Natural next additions
- Budget limits per category with over-budget alerts
- Custom date range / month picker on Summary
- Swipe-to-delete instead of long-press
- Receipt photo upload (you already have Cloudinary env vars ready for this)
