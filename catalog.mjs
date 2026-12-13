export const rounds = ['ed_i', 'ed_ii', 'ea_i', 'ea_ii'];
export function offered(value) {
  return typeof value === 'string' && !['—','Not listed','Not verified','Not applicable'].includes(value);
}
export function selectColleges(colleges, filters, saved) {
  const query = filters.query.trim().toLowerCase();
  return colleges.filter(c =>
    (!query || `${c.college} ${c.international_funding}`.toLowerCase().includes(query)) &&
    (!filters.round || offered(c[filters.round])) &&
    (!filters.merit || c.international_merit_status === filters.merit) &&
    (!filters.rank || c.rank <= Number(filters.rank)) &&
    (!filters.review || c.verification_status.startsWith('Review')) &&
    (!filters.shortlist || saved.has(c.rank))
  );
}
export function validateCatalog(data) {
  const keys=['college','ed_i','ed_ii','ea_i','ea_ii','regular_or_other','international_funding','deadline_source','international_aid_source','notes'];
  if (!data || !Array.isArray(data.colleges) || data.colleges.length !== 100 || new Set(data.colleges.map(c=>c.rank)).size !== 100) throw new Error('Invalid college directory');
  for (const c of data.colleges) {
    if (!Number.isInteger(c.rank) || c.rank < 1 || c.rank > 100 || keys.some(k=>typeof c[k] !== 'string')) throw new Error('Invalid college record');
    for (const key of ['deadline_source','international_aid_source']) if (new URL(c[key]).protocol !== 'https:') throw new Error('Invalid official source');
  }
  return data.colleges;
}
