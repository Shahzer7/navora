const pet=document.getElementById('booboo-pet'),toggle=document.getElementById('cat-toggle');
let wakeTimer;
pet.addEventListener('pointerdown',()=>{
 pet.classList.add('cat-awake');clearTimeout(wakeTimer);
 wakeTimer=setTimeout(()=>pet.classList.remove('cat-awake'),2200);
});
let hidden=false;
try{hidden=localStorage.getItem('navora-cat-hidden')==='1'}catch{}
function draw(){toggle.hidden=false;pet.hidden=hidden;toggle.textContent=hidden?'Show cat':'Hide cat';toggle.setAttribute('aria-pressed',String(!hidden))}
toggle.onclick=()=>{hidden=!hidden;try{localStorage.setItem('navora-cat-hidden',hidden?'1':'0')}catch{}draw()};
draw();

const nudge=document.getElementById('booboo-nudge');
const seenKey='navora-booboo-intro-seen';
function dismissNudge(){nudge.hidden=true;try{sessionStorage.setItem(seenKey,'1')}catch{}}
document.getElementById('booboo-nudge-dismiss').onclick=dismissNudge;
for(const id of ['ask-booboo','perch-booboo','booboo-nudge-open','mentor-help'])document.getElementById(id).addEventListener('click',dismissNudge);
setTimeout(()=>{
 try{if(sessionStorage.getItem(seenKey))return}catch{}
 if(scrollY>100||document.querySelector('dialog[open],input:focus,textarea:focus,select:focus')||document.getElementById('ask-booboo').hidden)return;
 nudge.hidden=false;try{sessionStorage.setItem(seenKey,'1')}catch{}
 setTimeout(()=>{if(!nudge.contains(document.activeElement))nudge.hidden=true},10000);
},4000);
