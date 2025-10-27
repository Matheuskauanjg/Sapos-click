import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAhIljaPlzo0WGd84RmKkabhBq_5rNfG6g",
  authDomain: "cartas-b2d5d.firebaseapp.com",
  projectId: "cartas-b2d5d",
  storageBucket: "cartas-b2d5d.firebasestorage.app",
  messagingSenderId: "458255866753",
  appId: "1:458255866753:web:32d765bd55ab3b523fe680"
};

const app = initializeApp(firebaseConfig);

export default app;