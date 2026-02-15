
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js';

// Configuration updated with provided credentials
const firebaseConfig = {
  apiKey: "AIzaSyAIDCXmJN7H_DrSA9GkFhrGhoTdw7kx70Y",
  authDomain: "gen-lang-client-0667127296.firebaseapp.com",
  projectId: "gen-lang-client-0667127296",
  storageBucket: "gen-lang-client-0667127296.firebasestorage.app",
  messagingSenderId: "488039705834",
  appId: "1:488039705834:web:177ad71953f624d9fafb93",
  measurementId: "G-B4S1P1054W"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storageBucket = getStorage(app);
export const analytics = getAnalytics(app);
