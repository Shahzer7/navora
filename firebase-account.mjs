import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {initializeAuth,browserSessionPersistence,browserPopupRedirectResolver,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,deleteUser,reauthenticateWithPopup} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,setDoc,deleteDoc} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

export function connect(config){
 const app=initializeApp(config,'navora');
 const auth=initializeAuth(app,{persistence:browserSessionPersistence,popupRedirectResolver:browserPopupRedirectResolver});
 const db=getFirestore(app);
 const google=new GoogleAuthProvider();
 google.setCustomParameters({prompt:'select_account'});
 const ref=user=>doc(db,'navoraProfiles',user.uid);
 return {
  observe:callback=>onAuthStateChanged(auth,callback),
  login:()=>signInWithPopup(auth,google),
  logout:()=>signOut(auth),
  async read(user){return (await getDocFromServer(ref(user))).data()},
  save:(user,fields)=>setDoc(ref(user),fields),
  async remove(user){
   await reauthenticateWithPopup(user,google);
   await deleteDoc(ref(user));
   await deleteUser(user);
  }
 };
}
