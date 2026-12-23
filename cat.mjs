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
