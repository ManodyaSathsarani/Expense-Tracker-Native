import { initializeApp, FirebaseApp } from 'firebase/app';
// @ts-ignore — getReactNativePersistence exists in the RN build of firebase/auth
// at runtime but is missing from the published TypeScript definitions.
// This is a long-standing, well-documented false positive (works fine on device).
import { initializeAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Uses the env vars you already have in your .env (EXPO_PUBLIC_ prefix
// makes them available on the client with Expo).
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app: FirebaseApp = initializeApp(firebaseConfig);

// initializeAuth + AsyncStorage persistence so users stay logged in
// between app restarts on native (getAuth() alone won't persist on RN).
export const auth: Auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db: Firestore = getFirestore(app);

export default app;
