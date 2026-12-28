// Read only. A changed registry record requires editorial review, never an automatic rewrite.
import { readFileSync } from 'node:fs';
const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url),'utf8'));
const capture = process.argv.includes('--snapshot');
const baseline = capture ? {} : read('../src/lib/registry.json').records;
const records = {};
for (const t of read('../data/trials.json')) {
  const nct = t.id.replace('-','').toUpperCase();
  if (!/^NCT\d{8}$/.test(nct)) throw Error('Unexpected ID');
  const res = await fetch(`https://clinicaltrials.gov/api/v2/studies/${nct}`,{signal:AbortSignal.timeout(20000)});
  if (!res.ok) throw Error(`${nct}: ${res.status}`);
  const {protocolSection:p,hasResults} = await res.json();
  const status = p.statusModule;
  if(p.identificationModule.nctId!==nct || !status.lastUpdatePostDateStruct?.date) throw Error(`Invalid response: ${nct}`);
  const record = records[t.id] = {
    updated:status.lastUpdatePostDateStruct.date,
    papers:(p.referencesModule?.references??[]).filter(r=>['DERIVED','RESULT'].includes(r.type)&&/^\d+$/.test(r.pmid)).map(r=>({pmid:r.pmid,citation:r.citation}))
  };
  if (t.results_posted!==hasResults || t.status!==status.overallStatus.toLowerCase() || t.enrollment!==p.designModule.enrollmentInfo.count || (!capture && JSON.stringify(record)!==JSON.stringify(baseline[t.id]))) {
    console.error(`Review https://clinicaltrials.gov/study/${nct} — ${record.updated}, ${status.overallStatus}, results ${hasResults}, enrollment ${p.designModule.enrollmentInfo.count}`);
    process.exitCode=1;
  }
}
if (!process.exitCode) console.log(capture ? JSON.stringify({checked:new Date().toISOString().slice(0,10),records},null,2) : `Matched ${Object.keys(records).length} registry records.`);
