// ===============================
// 🔥 FIREBASE CORE
// ===============================

import { initializeApp, getApps, getApp } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

import { getFirestore } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { getAuth } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ===============================
// ⚙️ CONFIG
// ===============================

const firebaseConfig = {
  apiKey: "AIzaSyDRhT69Xwvi45TqulzvgRKvZN-NmLBc6gM",
  authDomain: "food-district-c405f.firebaseapp.com",
  projectId: "food-district-c405f",
  storageBucket: "food-district-c405f.firebasestorage.app",
  messagingSenderId: "63119230413",
  appId: "1:63119230413:web:0530ae1a7cfd7a8e79b084"
};

// ===============================
// 🚀 INIT (SAFE RE-INITIALIZATION)
// ===============================

// Prevent multiple initializations
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// ===============================
// 📦 EXPORT SERVICES
// ===============================

export const db = getFirestore(app);
export const auth = getAuth(app);
