import { getClaim, products, trials } from './data';

export const program = { id:'somavaratan', source:'versartis-q2-2018' };
const notes: Record<string,[string,string,string?]> = {
  'nct-01909479':['Extension only','The main MOD-4023 study finished. The sponsor said it had enough safety data and ended the long-term extension. A termination flag applies to the record as a whole.','nct01909479-extension'],
  'nct-02092077':['Business decision','The TV-1106 sponsor gave a business reason. That tells us why this study stopped, not whether the compound worked.','nct02092077-why-stopped'],
  'nct-00630487':['Recruitment','Nine people enrolled. None were randomized or received somatropin. The detailed description attributes the stop to recruitment, not safety.','nct00630487-recruitment'],
  'nct-00555009':['Recruitment','The team could not recruit the population required by the protocol. The sponsor specifically excluded safety concerns as a reason for stopping.','nct00555009-recruitment'],
  'nct-01698944':['Recruitment','The sponsor reported low recruitment in this cardiovascular study.'],
  'nct-00720902':['Recruitment','Poor enrollment ended this study of cardiovascular risk factors.'],
  'nct-00807365':['Investigator departure','The registry says the principal investigator left Johns Hopkins.'],
  'nct-01410799':['Funding','The registry gives a two-word explanation: “Funding ended.”'],
  'nct-00432263':['Reason not recorded','The record shows zero enrollment. It offers no treatment comparison.'],
  'nct-00527046':['Reason not recorded','The study of CP-424,391 has an enrollment count but no stop reason in the registry field. I have left the cause open.']
};
export const studyFiles=trials.filter(t=>['terminated','withdrawn'].includes(t.status)).map(t=>{
  if(!notes[t.id]) throw Error(`Review closed trial ${t.id}`);
  const [reason,note,claim]=notes[t.id];
  if(claim && getClaim(claim)?.trial_id!==t.id) throw Error(`Check ${claim}`);
  return {...t,reason,note,claim};
}).sort((a,b)=>Object.keys(notes).indexOf(a.id)-Object.keys(notes).indexOf(b.id));

export const productFiles=products.filter(p=>p.status!=='listed').map(p=>{
  const claim=getClaim(p.id==='nhpp-pituitary-hgh'?'nhpp-stopped-1985':`${p.id}-${p.status}`);
  if(!claim) throw Error(`Missing historical evidence for ${p.id}`);
  const reason=p.id==='nhpp-pituitary-hgh'?'Distribution stopped':p.status==='withdrawn'?'Approval withdrawn':'Discontinued listing';
  return {...p,claim,reason,source:claim.sources[0]};
});
