export function comparisons(c,p){
 const results=[],sat=c.cds.sat,{p25,p75}=sat.composite;
 const add=(label,value,meets,url)=>results.push({label,value,meets,url});
 if(p.sat!=null){
   const known=p25>0&&p75>=p25;
   add('SAT',known?`${p25}–${p75} · ${sat.cohort} · ${p.sat<p25?'below range':p.sat>p75?'above range':'within range'}`:'',known?p.sat>=p25:null,sat.source_url);
 }
 if(p.gpa!=null){
   const {average:avg,page,cohort,source_url}=c.cds.gpa||{};
   add('GPA',avg?`${avg} · ${cohort} · ${p.gpa>=avg?'at or above':'below'} average (C12, p. ${page})`:'',avg?p.gpa>=avg:null,source_url);
 }
 if(p.need!=null){
   const avg=c.cds.average_institutional_aid_usd;
   const money=n=>'$'+Math.round(n).toLocaleString('en-US');
   add('Aid',avg==null?'':`${money(avg)} · ${c.cds.aid_year} · ${avg>=p.need?'historical average ≥ target':money(p.need-avg)+' below target'}${c.cds.status==='reported_with_caveat'?' · see caveat':''}`,avg==null?null:avg>=p.need,c.cds.source_url);
 }
 for(const [key,label,field] of [['ielts','IELTS','ielts'],['det','Duolingo','duolingo']]){
   if(p[key]==null)continue;
   const e=c.english,minimum=e?.policy==='Minimum scores'&&/^\d+(?:\.\d+)?$/.test(e[field])?Number(e[field]):null;
   const known=minimum!=null&&minimum>0&&minimum<=(key==='ielts'?9:160);
   add(label,known?'Minimum '+minimum+' · '+(p[key]>=minimum?'met':'below minimum'):'',known?p[key]>=minimum:null,e?.url);
 }
 return results;
}
