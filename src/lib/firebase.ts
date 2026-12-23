"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";

function hasFirebaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );
}

function getFirebaseApp(): FirebaseApp {
  const existing = getApps()[0];
  if (existing) return existing;

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

  if (!apiKey || !authDomain || !projectId || !appId) {
    throw new Error("Google Sign-In is not configured yet. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local.");
  }

  return initializeApp({ apiKey, authDomain, projectId, appId });
}

function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

/**
 * Opens the Firebase Google popup and returns the ID token for POST /api/auth/google.
 * Falls back to signInWithRedirect when the browser blocks popups (returns null while redirecting).
 */
export async function signInWithGooglePopup(): Promise<string | null> {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  const provider = createGoogleProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user.getIdToken();
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

/** Completes a Google signInWithRedirect flow on return and returns the Firebase ID token, if any. */
export async function consumeGoogleRedirectToken(): Promise<string | null> {
  if (!hasFirebaseConfig()) return null;
  const auth = getAuth(getFirebaseApp());
  const result = await getRedirectResult(auth);
  return result ? result.user.getIdToken() : null;
}
