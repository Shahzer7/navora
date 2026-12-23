const {readFileSync}=require('node:fs');
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {collection,doc,getDocs,getDoc,setDoc,updateDoc,deleteDoc,onSnapshot}=require('firebase/firestore');
const assert=require('node:assert/strict');

(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-navora',firestore:{rules:readFileSync('firestore.rules','utf8')}});
 try{
  const account=(id,verified=true)=>env.authenticatedContext(id,{email_verified:verified,firebase:{sign_in_provider:'google.com'}}).firestore();
  const first=account('a'),second=account('a');
  const path='navoraProfiles/a/applications';
  const ref=db=>doc(db,path,'pomona-college');
  const plan={stage:'Preparing',round:'ed_i',due:'2027-01-01',tasks:['Essays'],notes:'Private test note'};
  await assertSucceeds(setDoc(ref(first),plan));
  assert.equal((await getDocs(collection(second,path))).size,1);
  assert.deepEqual((await getDoc(ref(second))).data(),plan);
  for(const other of [account('b'),account('a',false),env.unauthenticatedContext().firestore()]){
   await assertFails(getDoc(ref(other)));
   await assertFails(getDocs(collection(other,path)));
   await assertFails(setDoc(doc(other,path,'other'),plan));
   await assertFails(updateDoc(ref(other),{notes:'changed'}));
   await assertFails(deleteDoc(ref(other)));
  }
  await assertFails(updateDoc(ref(first),{notes:'x'.repeat(501)}));
  await assertFails(updateDoc(ref(first),{uid:'b'}));
  await assertFails(updateDoc(ref(first),{tasks:['Invalid']}));
  const seen=new Promise((resolve,reject)=>{
   const stop=onSnapshot(ref(second),s=>{if(s.data()?.notes==='Updated'){stop();resolve()}},reject);
  });
  await updateDoc(ref(first),{notes:'Updated'});
  await seen;
  await updateDoc(ref(second),{stage:'Submitted'});
  assert.equal((await getDoc(ref(first))).data().stage,'Submitted');
  await deleteDoc(ref(first));
  assert.equal((await getDocs(collection(second,path))).size,0);
  const university=db=>doc(db,path,'university-186131');
  await assertSucceeds(setDoc(university(first),plan));
  assert.deepEqual((await getDoc(university(second))).data(),plan);
  for(const other of [account('b'),account('a',false),env.unauthenticatedContext().firestore()]){
   await assertFails(getDoc(university(other)));
   await assertFails(setDoc(university(other),plan));
   await assertFails(updateDoc(university(other),{notes:'changed'}));
   await assertFails(deleteDoc(university(other)));
  }
  await assertSucceeds(updateDoc(university(second),{notes:'University account note'}));
  assert.equal((await getDoc(university(first))).data().notes,'University account note');
  await assertSucceeds(deleteDoc(university(first)));
  console.log('Passed: college and university plans, two clients, owner updates, list isolation, invalid records and deletion.');
 }finally{await env.cleanup()}
})().catch(e=>{console.error(e);process.exitCode=1});
