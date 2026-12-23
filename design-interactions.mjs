// Native navigation and field patterns; every task remains available without this module.
const toggle=document.querySelector('#navigation-toggle');
const nav=document.querySelector('#main-navigation');
const mobile=matchMedia('(max-width: 720px)');
function setMenu(open){
 const returnFocus=mobile.matches&&!open&&nav.contains(document.activeElement);
 toggle.setAttribute('aria-expanded',String(open));
 nav.hidden=mobile.matches&&!open;
 if(returnFocus)toggle.focus();
}
function adapt(){toggle.hidden=!mobile.matches;setMenu(false)}
toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',event=>{if(event.target.closest('a,button')&&mobile.matches)setMenu(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&mobile.matches&&toggle.getAttribute('aria-expanded')==='true'){setMenu(false);toggle.focus()}});
mobile.addEventListener('change',adapt);
adapt();
for(const control of document.querySelectorAll('.uni-extra select')){
 const label=document.createElement('label');label.className='uni-control';label.htmlFor=control.id;
 label.append(document.createTextNode(control.getAttribute('aria-label')));
 control.before(label);label.append(control);
}
