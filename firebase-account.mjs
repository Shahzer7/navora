import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {initializeAuth,browserSessionPersistence,browserPopupRedirectResolver,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,deleteUser,reauthenticateWithPopup} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,setDoc,deleteDoc,updateDoc,collection,onSnapshot,getDocsFromServer,writeBatch,runTransaction} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

export function connect(config){
 const app=initializeApp(config,'navora');
 const auth=initializeAuth(app,{persistence:browserSessionPersistence,popupRedirectResolver:browserPopupRedirectResolver});
 const db=getFirestore(app);
 const google=new GoogleAuthProvider();
 google.setCustomParameters({prompt:'select_account'});
 const ref=user=>doc(db,'navoraProfiles',user.uid);
 const plans=user=>collection(ref(user),'applications');
 return {
  watch(user,receive,error){
   return onSnapshot(plans(user),{includeMetadataChanges:true},snap=>{
    if(!snap.metadata.hasPendingWrites)receive(Object.fromEntries(snap.docs.map(d=>[d.id,d.data()])),snap.metadata.fromCache);
   },error);
  },
  add(user,id,plan){
   const target=doc(plans(user),id);
   return runTransaction(db,async tx=>{
    if((await tx.get(target)).exists())return false;
    tx.set(target,plan);
    return true;
   });
  },
  edit:(user,id,patch)=>updateDoc(doc(plans(user),id),patch),
  drop:(user,id)=>deleteDoc(doc(plans(user),id)),
  observe:callback=>onAuthStateChanged(auth,callback),
  login:()=>signInWithPopup(auth,google),
  logout:()=>signOut(auth),
  async read(user){return (await getDocFromServer(ref(user))).data()},
  save:(user,fields)=>setDoc(ref(user),fields),
  async remove(user){
   await reauthenticateWithPopup(user,google);
   const records=await getDocsFromServer(plans(user));
   const batch=writeBatch(db);
   records.forEach(record=>batch.delete(record.ref));
   batch.delete(ref(user));
   await batch.commit();
   await deleteUser(user);
  }
 };
}
