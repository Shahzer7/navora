// CDS C12, enrolled first-year GPA submitters. Same reports and cohorts as C9.
const c12 = {
 'lafayette-college':[3.56,13],
 'whitman-college':[3.69,11],
 'hobart-and-william-smith-colleges':[3.83,21],
 'virginia-military-institute':[3.60,26],
 'southwestern-university':[3.50,9]
};
export function comparisons(c,p){
 const results=[],sat=c.cds.sat,{p25,p75}=sat.composite;
 const add=(label,value,meets,url)=>results.push({label,value,meets,url});
 if(p.sat!=null){
   const known=p25>0&&p75>=p25;
   add('SAT',known?`${p25}–${p75} · ${sat.cohort} · ${p.sat<p25?'below range':p.sat>p75?'above range':'within range'}`:'',known?p.sat>=p25:null,sat.source_url);
 }
 if(p.gpa!=null){
   const [avg,page]=c12[c.id]||[];
   add('GPA',avg?`${avg.toFixed(2)} · ${sat.cohort} · ${p.gpa>=avg?'at or above':'below'} average (C12, p. ${page})`:'',avg?p.gpa>=avg:null,sat.source_url);
 }
 if(p.need!=null){
   const avg=c.cds.average_institutional_aid_usd;
   const money=n=>'$'+Math.round(n).toLocaleString('en-US');
   add('Aid',avg==null?'':`${money(avg)} · ${c.cds.aid_year} · ${avg>=p.need?'average covers target':money(p.need-avg)+' below target'}${c.cds.status==='reported_with_caveat'?' · see caveat':''}`,avg==null?null:avg>=p.need,c.cds.source_url);
 }
 return results;
}
