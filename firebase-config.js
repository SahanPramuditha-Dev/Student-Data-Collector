import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAhh3lmKHxBdAS9LxisMp3KuHnnNyGqXf8",
  authDomain: "student-data-collector-f9baa.firebaseapp.com",
  projectId: "student-data-collector-f9baa",
  storageBucket: "student-data-collector-f9baa.firebasestorage.app",
  messagingSenderId: "55981877460",
  appId: "1:55981877460:web:0beaf2f02ed0975b847341"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const studentsCollectionName = "Students";

export { app, auth, db, studentsCollectionName };
