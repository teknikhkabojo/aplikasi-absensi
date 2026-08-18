import { initializeApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const hasFirebaseConfig =
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey.startsWith("AIzaSy") &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId.length > 10 &&
  firebaseConfig.appId &&
  firebaseConfig.appId.includes(":")

let auth = null

if (hasFirebaseConfig && !getApps().length) {
  const app = initializeApp(firebaseConfig)
  auth = getAuth(app)
}

export { auth, hasFirebaseConfig }
