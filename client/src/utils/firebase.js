
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "hireready-5dc37.firebaseapp.com",
  projectId: "hireready-5dc37",
  storageBucket: "hireready-5dc37.firebasestorage.app",
  messagingSenderId: "303551806260",
  appId: "1:303551806260:web:0ffa67abf0c7244fd4c361"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export {auth , provider}