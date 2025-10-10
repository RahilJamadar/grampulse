// Firebase core SDK
import { initializeApp } from "firebase/app";

// Firebase modules
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase config for GramPulse
const firebaseConfig = {
  apiKey: "AIzaSyBky2LYj5ZlmoOCMPX8CsWzv5H0NaN5HMI",
  authDomain: "grampulse-ca908.firebaseapp.com",
  projectId: "grampulse-ca908",
  storageBucket: "grampulse-ca908.appspot.com", // ✅ corrected domain
  messagingSenderId: "178649202575",
  appId: "1:178649202575:web:850c0268b558c8a2f115fa"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);