import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,signInAnonymously,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,onSnapshot,collection,query,where,getDocs,writeBatch,orderBy} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {firebaseConfig} from "./firebase-config.js";
const app=initializeApp(firebaseConfig);
export const auth=getAuth(app), db=getFirestore(app);
export {signInAnonymously,signInWithEmailAndPassword,signOut,onAuthStateChanged,doc,getDoc,setDoc,onSnapshot,collection,query,where,getDocs,writeBatch,orderBy};
