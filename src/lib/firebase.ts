import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDdwctagHhj-kj_JPZLhsmrJm4korAkdu4",
  authDomain: "monitoringaquarium-52f11.firebaseapp.com",
  databaseURL: "https://monitoringaquarium-52f11-default-rtdb.firebaseio.com",
  projectId: "monitoringaquarium-52f11",
  storageBucket: "monitoringaquarium-52f11.firebasestorage.app",
  messagingSenderId: "426687097538",
  appId: "1:426687097538:web:28d11407fcecd635e3295b",
  measurementId: "G-J192Z92LPE"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;