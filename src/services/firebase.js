// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyB7bRXqDYlm1h6yEoavJEyRvt4c-VIZaF0",
  authDomain: "brightcarspa-557f7.firebaseapp.com",
  projectId: "brightcarspa-557f7",
  storageBucket: "brightcarspa-557f7.firebasestorage.app",
  messagingSenderId: "696598592000",
  appId: "1:696598592000:web:84ba7599387cab2709b6e5",
  measurementId: "G-X05XR7FBLP"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
