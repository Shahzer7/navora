import {readFile,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
const root=new URL(existsSync(new URL('../colleges.json',import.meta.url))?'../':'../dist/',import.meta.url);
const {programs}=await import(new URL('majors.mjs',root));
const {universityPrograms}=await import(new URL('university-programs.mjs',root));
const {policies}=await import(new URL('university-policies.mjs',root));
const lac=JSON.parse(await readFile(new URL('colleges.json',root),'utf8'));
const universities=JSON.parse(await readFile(new URL('universities.json',root),'utf8'));
const records=lac.colleges.map(c=>({
 name:c.college,location:c.location,type:'liberal arts college',operating_status:c.operating_status,cycle:c.target_entry_term,checked:c.checked_date,
 programs:programs[c.id]?{...programs[c.id],coverage:'Transcribed entries, not proof of a complete current catalog. Unlisted majors are unverified, not absent.'}:undefined,academic:{sat:c.cds.sat,gpa:c.cds.gpa},
 verification:c.verification_status,cycle_evidence:c.cycle_evidence,notes:c.notes,
 dates:{'ED I':c.ed_i,'ED II':c.ed_ii,'EA I':c.ea_i,'EA II':c.ea_ii,RD:c.regular_or_other,source:c.deadline_source},
 funding:{summary:c.international_funding,source:c.international_aid_source},
 aid:{status:c.cds.status,average:c.cds.average_institutional_aid_usd,year:c.cds.aid_year,source:c.cds.source_url,note:c.cds.note},
 english:c.english,documents:c.documents
}));
for(const u of universities){
 const p=policies[u.UNITID]||{};
 const rounds=['ED I','ED II','EA I','EA II','REA','RD / rolling'];
 records.push({name:u.INSTNM,location:{city:u.CITY,state:u.STABBR,source_url:'https://collegescorecard.ed.gov/school/?'+u.UNITID},institution_control:u.CONTROL==='1'?'public':['2','3'].includes(u.CONTROL)?'private':'unknown',programs:universityPrograms[u.UNITID],type:'university',admissions_status:p.admissions_status,verification:'Published directory transcription; confirm current policy with official sources.',
  notes:p.note,dates:{...Object.fromEntries(rounds.map((r,i)=>[r,(p.dates||u.grid)?.[i]])),rounds,values:p.dates||u.grid?.slice(0,6),source:p.sources?.find(([label])=>/application|calendar|deadline/i.test(label))?.[1]||(u.page?'https://content.commonapp.org/Files/ReqGrid.pdf#page='+u.page:undefined)},
  funding:{summary:p.funding,checked:p.funding_checked,source:p.sources?.find(([label])=>/funding|financial aid|international aid/i.test(label))?.[1]},aid:{summary:p.aid},english:p.english,sources:p.sources||[],website:'https://'+u.INSTURL.replace(/^https?:\/\//,'')});
}
await writeFile(new URL('./knowledge.json',import.meta.url),JSON.stringify(records)+'\n');
console.log('Built counselor reference index: '+records.length+' institutions. Existing caveats retained.');
