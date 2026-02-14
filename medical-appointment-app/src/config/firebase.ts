import { initializeApp } from "firebase/app";
import { Auth, getAuth } from "firebase/auth";
import { Firestore, getFirestore } from "firebase/firestore";

// My web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDWCiQkL2AHZEohnrr3afpTrMEZL4PZ9xA",
  authDomain: "medical-appointment-app-79183.firebaseapp.com",
  projectId: "medical-appointment-app-79183",
  storageBucket: "medical-appointment-app-79183.firebasestorage.app",
  messagingSenderId: "1092175781023",
  appId: "1:1092175781023:web:37b99b028bb371516f56aa",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

export default app;
