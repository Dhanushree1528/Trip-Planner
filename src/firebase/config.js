import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDC173FYg72aCv6eojZdECmPF3DjbmzsmA",
  authDomain: "tripplanner-7b89c.firebaseapp.com",
  databaseURL: "https://tripplanner-7b89c-default-rtdb.firebaseio.com",
  projectId: "tripplanner-7b89c",
  storageBucket: "tripplanner-7b89c.firebasestorage.app",
  messagingSenderId: "32194479904",
  appId: "1:32194479904:web:78603e5b57556914ee3945"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getDatabase(app);