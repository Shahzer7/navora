export function offered(value) {
  return typeof value === 'string' && !['—','Not listed','Not verified','Not applicable'].includes(value);
}
const normalized = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/&/g,'and').replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function selectColleges(colleges, filters, saved) {
  const query = normalized(filters.query);
  return colleges.filter(c =>
    (!query || normalized(`${c.college} ${c.international_funding}`).includes(query)) &&
    (!filters.round || offered(c[filters.round])) &&
    (!filters.merit || c.international_merit_status === filters.merit) &&
    (!filters.rank || c.rank <= Number(filters.rank)) &&
    (!filters.review || c.verification_status.startsWith('Review')) &&
    (!filters.shortlist || saved.has(c.rank))
  );
}
export function validateCatalog(data) {
  const keys=['id','verification_status','cycle_evidence','financial_aid_deadline','scholarship_priority_or_supplement_deadline','checked_date','international_merit_status','college','ed_i','ed_ii','ea_i','ea_ii','regular_or_other','international_funding','deadline_source','international_aid_source','notes'];
  if (!data || !Array.isArray(data.colleges) || data.colleges.length !== 100 || new Set(data.colleges.map(c=>c.rank)).size !== 100 || new Set(data.colleges.map(c=>c.id)).size !== 100) throw new Error('Invalid college directory');
  for (const c of data.colleges) {
    if (!Number.isInteger(c.rank) || c.rank < 1 || c.rank > 100 || keys.some(k=>typeof c[k] !== 'string')) throw new Error('Invalid college record');
    if (!/^[a-z0-9-]+$/.test(c.id) || typeof c.ranking_position_only!=='boolean' || !/^\d{4}-\d{2}-\d{2}$/.test(c.checked_date) || !Array.isArray(c.additional_official_sources)) throw new Error('Invalid college metadata');
    for (const key of ['deadline_source','international_aid_source','ranking_source']) if (new URL(c[key]).protocol !== 'https:') throw new Error('Invalid official source');
  }
  if (!data.metadata || !/^\d{4}-\d{2}-\d{2}$/.test(data.metadata.checked_date)) throw new Error('Invalid research metadata');
  for (const c of data.colleges) for (const url of c.additional_official_sources) if (new URL(url).protocol!=='https:') throw new Error('Invalid additional source');
  return data.colleges;
}
