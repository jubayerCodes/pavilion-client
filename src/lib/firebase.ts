"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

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

/** Opens the Firebase Google popup and returns the verified Firebase ID token for POST /api/auth/google. */
export async function signInWithGooglePopup(): Promise<string> {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user.getIdToken();
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "auth/popup-blocked") {
      throw new Error("Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.");
    }
    if (code === "auth/popup-closed-by-user") {
      throw new Error("Google sign-in was cancelled. Please try again.");
    }
    throw err;
  }
}
