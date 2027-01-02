import { getClaim } from "./data";

export const glossaryPage={
  title:"Scientific glossary",url:"/glossary",
  text:"Look up growth hormone terms and abbreviations, then follow each definition to a claim and its sources.",
};
export const healthPage={
  title:"Growth hormone and male sexual health",url:"/sexual-health",
  text:"Compare evidence on erectile function, premature ejaculation, penile enlargement and injury recovery.",
  keywords:"sexual performance penis enhancement PE ED PDE5 drug sildenafil tadalafil growth factors protein peptides healing BPC-157 platelet rich plasma PRP L-arginine traction",
};
export const childhoodPage={
  title:"Growth hormone treatment in childhood",url:"/childhood-treatment",
  text:"Compare evidence on height, long-term safety and side effects in children given growth hormone.",
  keywords:"pediatric children kids height short stature ISS Turner syndrome GHD deficiency safety risks side effects weekly daily somatropin mortality cancer scoliosis Prader-Willi PWS SGA small for gestational age quality of life development",
};
export const adultPage={
  title:"Growth hormone treatment in adults",url:"/adult-treatment",
  text:"Compare evidence on diagnosis, body composition, strength, long-term safety and side effects in adults given growth hormone.",
  keywords:"adult AGHD GHD deficiency hypopituitarism pituitary replacement safety risks side effects anti-aging antiaging bodybuilding muscle strength fat loss quality of life mortality cancer diabetes bone fracture heart stimulation test macimorelin",
};
export const undiagnosedPage={
  title:"Growth hormone without a diagnosis",url:"/without-diagnosis",
  text:"Compare evidence on growth hormone, MK-677 and peptides used for aging, muscle or sport, including harms and US law.",
  keywords:"HGH anti-aging antiaging longevity bodybuilding muscle strength athlete sport doping performance secretagogue peptide peptides MK-677 ibutamoren CJC-1295 ipamorelin sermorelin tesamorelin legal law side effects risks healthy adults",
};

const entries=[
  ["ALS","Acid-labile subunit","axis-ternary","/molecule/igfbp"],
  ["GH","Growth hormone","axis-gh-pulses","/molecule"],
  ["GHBP","Growth hormone binding protein","ghbp-shedding","/molecule/ghbp"],
  ["GHR","Growth hormone receptor","ghr-complex","/molecule/receptor"],
  ["GHRH","Growth hormone-releasing hormone","axis-ghrh","/axis"],
  ["IGF-1","Insulin-like growth factor 1","axis-igf1-production","/molecule/igf-1-vs-igf-2"],
  ["IGF-2","Insulin-like growth factor 2","igf2-chain","/molecule/ensemble"],
  ["IGFBP","Insulin-like growth factor binding protein","axis-igfbps","/molecule/igfbp"],
  ["JAK2","Janus kinase 2","ghr-jak2","/molecule/signaling"],
  ["Somatostatin","Hormone that inhibits GH release","axis-somatostatin","/axis"],
  ["Somatotroph","GH-producing pituitary cell","axis-gh-pulses","/molecule/pulsatility"],
  ["STAT5","Signal transducer and activator of transcription 5","ghr-stat5","/molecule/signaling"],
] as const;

export const terms=entries.map(([name,meaning,id,atlas])=>{
  const claim=getClaim(id);
  if(!claim?.sources.length) throw Error("Uncited glossary term "+name);
  const slug=name.toLowerCase();
  return {name,meaning,claim,atlas,slug,url:glossaryPage.url+"#"+slug};
});
