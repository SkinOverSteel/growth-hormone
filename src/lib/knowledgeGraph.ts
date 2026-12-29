import { getClaim, getSource, uniqueSources } from "./data";

function node(label:string, kind:string, href:string) {
  return {label,kind,href,sourceId:""};
}
function structure(id:string) {
  return node(id,"Structure","/molecule/structures?entry="+id);
}
function paper(label:string,sourceId:string) {
  return {...node(label,"Paper",getSource(sourceId).url),sourceId};
}

const igfs = "/molecule/igf-1-vs-igf-2";
const carriers = "/molecule/igfbp";
export const nodes = {
  gh:node("GH","Hormone","/molecule"),
  igf1:node("IGF-1","Hormone",igfs),
  igf2:node("IGF-2","Hormone",igfs),
  ghrh:node("GHRH","Hormone","/axis#control"),
  somatostatin:node("Somatostatin","Hormone","/axis#control"),
  ghr:node("GHR","Receptor","/molecule/receptor"),
  igf1r:node("IGF1R","Receptor",igfs),
  igf2r:node("IGF2R","Receptor",igfs),
  ira:node("IR-A","Receptor",igfs),
  jak2:node("JAK2","Signaling","/molecule/signaling"),
  stat5:node("STAT5","Signaling","/molecule/signaling"),
  ghbp:node("GHBP","Binding protein","/molecule/ghbp"),
  igfbp1:node("IGFBP-1","Binding protein",carriers),
  igfbp2:node("IGFBP-2","Binding protein",carriers),
  igfbp3:node("IGFBP-3","Binding protein",carriers),
  igfbp4:node("IGFBP-4","Binding protein",carriers),
  igfbp5:node("IGFBP-5","Binding protein",carriers),
  igfbp6:node("IGFBP-6","Binding protein",carriers),
  als:node("ALS","Transport","/axis#transport"),
  "3hhr":structure("3HHR"),
  "1hgu":structure("1HGU"),
  "1a22":structure("1A22"),
  "1gzr":structure("1GZR"),
  "2gf1":structure("2GF1"),
  "1igl":structure("1IGL"),
  "gh-assay":node("GH assays","Measurement","/assays?hormone=gh"),
  "igf1-assay":node("IGF-1 assays","Measurement","/assays?hormone=igf1"),
  sleep:paper("Sleep study","gh-sleep-1968"),
  pulses:paper("24-hour study","finkelstein-gh-secretion-1972"),
  methods:paper("Assay study","celniker-gh-immunoassays-1989"),
  puberty:paper("Puberty study","juul-igf1-1030-1994"),
  family:paper("Family study","igf2-growth"),
  plasma:paper("Plasma study","ghbp-plasma"),
  shedding:paper("Cell study","ghbp-release"),
};

export type NodeId = keyof typeof nodes;

function link(from:NodeId,verb:string,to:NodeId,claimId:string) {
  const claim = getClaim(claimId);
  if (!claim) throw Error("Missing graph evidence: "+claimId);
  return {from,verb,to,claim,sources:uniqueSources(claim.sources)};
}

// Edges are curated assertions, never inferred from shared keywords or citations.
export const connections = [
  link("gh","binds","ghr","ghr-complex"),
  link("gh","stimulates production of","igf1","axis-igf1-production"),
  link("ghbp","binds","gh","ghbp-availability"),
  link("ghrh","stimulates release of","gh","axis-ghrh"),
  link("somatostatin","reduces release of","gh","axis-somatostatin"),
  link("ghr","can release","ghbp","ghbp-shedding"),
  link("ghr","associates with","jak2","ghr-jak2"),
  link("jak2","phosphorylates","stat5","ghr-stat5"),
  link("igf1","can activate","igf1r","igf-shared-receptor"),
  link("igf2","can activate","igf1r","igf-shared-receptor"),
  link("igf2r","binds and helps clear","igf2","igf-clearance"),
  link("ira","binds","igf1","igf-insulin-receptor"),
  link("ira","binds","igf2","igf-insulin-receptor"),
  ...(["igfbp1","igfbp2","igfbp3","igfbp4","igfbp5","igfbp6"] as const).flatMap(id=>[
    link(id,"binds","igf1",id+"-profile"),
    link(id,"binds","igf2",id+"-profile"),
  ]),
  link("als","stabilizes the IGF-1 complex containing","igfbp3","axis-ternary"),
  link("3hhr","shows receptor-bound","gh","ghr-complex"),
  link("3hhr","includes two extracellular domains of","ghr","ghr-complex"),
  link("1hgu","shows receptor-free","gh","structure-1hgu"),
  link("1a22","shows the G120R variant of","gh","structure-1a22"),
  link("1a22","includes one extracellular domain of","ghr","structure-1a22"),
  link("1gzr","shows the crystal structure of","igf1","igf1-chain"),
  link("2gf1","shows a solution model of","igf1","structure-2gf1"),
  link("1igl","shows solution models of","igf2","igf2-chain"),
  link("gh-assay","can detect different forms of","gh","gh-circulating-forms"),
  link("ghbp","can interfere with","gh-assay","gh-ghbp-interference"),
  link("igf1-assay","measure","igf1","igf1-igfbp-dissociation"),
  link("sleep","examined sleep and peaks of","gh","pulse-sleep"),
  link("pulses","tracked daily fluctuations in","gh","gh-pulsatile-finkelstein-1972"),
  link("methods","compared","gh-assay","gh-antibody-specificity-celniker-1989"),
  link("puberty","examined age and levels of","igf1","igf1-age-puberty-juul-1994"),
  link("family","studied a variant in the gene for","igf2","igf2-development"),
  link("plasma","measured the protein-bound fraction of","gh","ghbp-bound"),
  link("shedding","examined the release of","ghbp","ghbp-shedding"),
];

export const graphSources = uniqueSources(connections.flatMap(c=>c.claim.sources));
