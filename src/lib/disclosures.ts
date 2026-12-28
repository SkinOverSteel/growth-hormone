import rows from './disclosures.json';
import { trials } from './data';

export const labels = {
  journal: 'Trial ID in journal article', public: 'Other public disclosure',
  linked: 'Registry-linked paper', possible: 'Possible paper match',
  open: 'Unresolved', zero: 'No participants',
};
export const auditDate = '2026-12-27';
export const files = rows.map(row=>{
  const trial=trials.find(t=>t.id===row.id);
  if (!trial || trial.results_posted || !Object.hasOwn(labels,row.kind)) throw Error(`Review disclosure: ${row.id}`);
  return {...row, trial, nct:row.id.replace('-','').toUpperCase(), label:labels[row.kind as keyof typeof labels]};
});
