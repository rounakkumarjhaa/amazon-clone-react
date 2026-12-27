import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const apiKey = process.env.REACT_APP_FIREBASE_API_KEY;

export const isFirebaseConfigured = Boolean(
  apiKey && apiKey !== "your_firebase_web_api_key_here"
);

const firebaseConfig = {
  apiKey: apiKey || "demo-unconfigured-key",
  authDomain: "clone-f3d66.firebaseapp.com",
  projectId: "clone-f3d66",
  storageBucket: "clone-f3d66.appspot.com",
  messagingSenderId: "68783870673",
  appId: "1:68783870673:web:97f1aeb9234982eba72bf0",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

export const signInWithGooglePopup = () => {
  if (!isFirebaseConfigured) {
    return Promise.reject(
      new Error("Firebase API key is not configured in .env")
    );
  }
  return signInWithPopup(auth, googleProvider);
};
