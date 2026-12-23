const pet=document.getElementById('booboo-pet'),toggle=document.getElementById('cat-toggle');
let hidden=false;
try{hidden=localStorage.getItem('navora-cat-hidden')==='1'}catch{}
function draw(){toggle.hidden=false;pet.hidden=hidden;toggle.textContent=hidden?'Show cat':'Hide cat';toggle.setAttribute('aria-pressed',String(!hidden))}
toggle.onclick=()=>{hidden=!hidden;try{localStorage.setItem('navora-cat-hidden',hidden?'1':'0')}catch{}draw()};
pet.onclick=()=>document.getElementById('ask-booboo').click();
draw();
