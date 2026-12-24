import {profileHTML} from './profile-html.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {marks,deadlines,english,policy,site,grid,degrees,extra,sat,money,pct,catalog} from './universities.mjs';
const list=JSON.parse(readFileSync('universities.json'));
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const link=([label,url])=>`<a href="${esc(url)}">${esc(label)}</a>`;
const write=(id,name,content)=>{
 const folder='universities/'+id;
 mkdirSync(folder,{recursive:true});
 const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)} | Shavora</title>
<link rel="stylesheet" href="../../university-profile.css">
<main><a href="../../#universities">← Shavora · Universities</a>
${content}</main></html>\n`;
 writeFileSync(folder+'/index.html',/^\d+$/.test(id)?profileHTML(html,folder,name):html);
};
for(const u of list){
 const {UNITID:id,INSTNM:name,STABBR:state}=u;
 const data=extra(u);
 const sources=[...(catalog(u)?[['Undergraduate program selections',catalog(u).source]]:[]),['University',site(u)],['College Scorecard','https://collegescorecard.ed.gov/school/?'+id],...policy(u)];
 if(u.grid)sources.push(['Common App',grid(u)]);
 if(id==='110714')sources.push(['Sammy the Banana Slug','https://www.ucsc.edu/about/mascot/']);
 const record={id,name,state,mascot:data.mascot||(id==='110714'?'Sammy the Banana Slug':null),application:deadlines(u),timing:data.note||null,
 internationalAdmission:data.rate||(id==='166683'?'Class of 2030 • 122 of 6,469 (1.89%)':null),
 funding:data.funding||(id==='166683'?'Need-based MIT Scholarship':null),
 ...(catalog(u)?{programs:catalog(u)}:{}),averageAid:data.aid||null,english:english(u)||null,sources};
 const section=(heading,...rows)=>'<h2>'+heading+'</h2>'+rows.filter(Boolean).map(r=>'<p>'+esc(r)+'</p>').join('');
 write(id,name,`<header>${marks.has(id)?'<img alt="" width="48" height="48" src="../../marks/'+id+'.webp">':''}<h1>${esc(name)}</h1>
 ${esc(u.CITY)}, ${link([state,'../'+state+'/'])} · Shavora #${list.indexOf(u)+1} by six-year graduation rate (${pct(u.C150_4)})${record.mascot?'<p>Mascot · '+esc(record.mascot)+'</p>':''}</header>
 ${section('First-year application',record.application,record.timing,u.grid&&'International application fee · '+u.grid[6],'Confirm undated deadlines and program exceptions before applying.')}
 ${section('Admissions','Overall · '+pct(u.ADM_RATE),'International · '+(record.internationalAdmission||'Unverified'),'SAT 25th / median / 75th percentiles across citizenships','Reading and writing · '+sat(u,'VR'),'Math · '+sat(u,'MT'))}
 ${section('Cost and international funding','Out-of-state tuition and fees · '+money(u.TUITIONFEE_OUT),record.funding||'Scholarship eligibility unverified.',record.averageAid||'CDS H6 average unverified.')}
 ${section('English proficiency',record.english||'Confirm tests and exemption requirements with admissions.')}
 ${catalog(u)?section('Recorded undergraduate majors',catalog(u).majors.join(', '),catalog(u).coverage+' Checked '+catalog(u).checked+'. '+catalog(u).note)+'\n ':''}${section('Reported degree fields',degrees(u))}
 <h2>Sources</h2>${sources.map(link).join(' · ')}`);
 writeFileSync('universities/'+id+'/sources.json',JSON.stringify(record,null,2)+'\n');
}
for(const state of new Set(list.map(u=>u.STABBR))){
 const schools=list.filter(u=>u.STABBR===state);
 write(state,state+' universities','<h1>Universities · '+state+'</h1><p>Ordered by six-year graduation rate in Shavora’s US directory.</p>'+schools.map(u=>'<article>'+link([u.INSTNM,'../'+u.UNITID+'/'])+'<p>'+esc(u.CITY)+' · '+pct(u.C150_4)+' graduated</p></article>').join(''));
}
