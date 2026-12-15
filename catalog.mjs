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
  const outcomes=['current_cycle_supported','partial_cycle_evidence','posted_unversioned','conflict_remains','prior_cycle_only','access_limited'];
  for (const c of data.colleges) if (c.source_review !== undefined) {
    const r=c.source_review;
    if (!r || typeof r.summary!=='string' || !r.summary.trim() || !outcomes.includes(r.outcome) || r.checked_date!==c.checked_date || !Array.isArray(r.sources) || !r.sources.length) throw new Error('Invalid source review');
    for (const url of r.sources) if (typeof url!=='string' || new URL(url).protocol!=='https:') throw new Error('Invalid review source');
  }
  if (data.metadata.follow_up_review) {
    const r=data.metadata.follow_up_review;
    if (r.reviewed_count!==data.colleges.filter(c=>c.source_review).length || r.remaining_review_count!==data.colleges.filter(c=>c.verification_status.startsWith('Review')).length || r.current_cycle_application_supported_count!==data.colleges.filter(c=>c.source_review?.outcome==='current_cycle_supported').length) throw new Error('Invalid research totals');
  }
  if (data.metadata.latest_review) {
    const r=data.metadata.latest_review;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.checked_date) || !Array.isArray(r.resolved_ranks) || new Set(r.resolved_ranks).size!==r.resolved_ranks.length || r.resolved_count!==r.resolved_ranks.length || r.reviewed_count!==data.colleges.filter(c=>c.source_review?.checked_date===r.checked_date).length || r.remaining_review_count!==data.metadata.follow_up_review?.remaining_review_count || r.resolved_ranks.some(rank=>!data.colleges.some(c=>c.rank===rank && c.source_review?.checked_date===r.checked_date && c.source_review.outcome==='current_cycle_supported' && !c.verification_status.startsWith('Review')))) throw new Error('Invalid latest review totals');
  }
  return data.colleges;
}
