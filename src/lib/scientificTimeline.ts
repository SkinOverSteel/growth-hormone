import { archiveSource } from "./archive";
import { canonicalUrl } from "./seo";

export const timelinePath = "/archive/scientific-timeline";
export const timelineTitle = "Scientific evidence timeline";
export const topics = {
  pituitary:"Pituitary GH",
  recombinant:"Recombinant GH",
  igf:"IGF research",
  structure:"Structural biology",
  assays:"Assays",
} as const;

type Milestone = {
  year:number;
  topic:keyof typeof topics;
  kind:"Paper" | "FDA approval" | "WHO standard" | "Consensus";
  title:string;
  finding:string;
  source:{label:string;url:string};
  related:[string,string];
};

const pubmed = (id:number) => ({label:"PubMed · "+id,url:"https://pubmed.ncbi.nlm.nih.gov/"+id+"/"});
function record(id:string,label:string) {
  return {label,url:archiveSource(id).url};
}

// The year describes the named event. PDB release dates, register updates and
// revisions of instructions for use can postdate the underlying event.
export const milestones:Milestone[] = [
  {
    year:1956, topic:"pituitary", kind:"Paper", title:"GH from human pituitary tissue",
    finding:"Li and Papkoff reported how they prepared growth hormone from human and monkey pituitary glands and described its properties.",
    source:pubmed(13390958), related:["/archive/1985","The pituitary supply program"],
  },
  {
    year:1957, topic:"igf", kind:"Paper", title:"A clue in blood serum",
    finding:"Salmon and Daughaday described a factor in serum that stimulated sulfate uptake in cartilage in the laboratory. The experiment measured a biological effect before researchers knew the factor’s sequence.",
    source:pubmed(13429201), related:["/axis","The GH and IGF-1 axis"],
  },
  {
    year:1958, topic:"pituitary", kind:"Paper", title:"A report from the clinic",
    finding:"Maurice Raben described treating one patient with human growth hormone. This case report documented use in a person, a different question from how to isolate the hormone.",
    source:pubmed(13563618), related:["/archive/1985","History of pituitary GH"],
  },
  {
    year:1968, topic:"pituitary", kind:"Paper", title:"A GH peak follows sleep onset",
    finding:"Seven of eight young adults showed a GH peak around the start of deep sleep. When the participants fell asleep later, the peak also came later.",
    source:record("gh-sleep-1968","Journal of Clinical Investigation"), related:["/molecule/pulsatility","Explore sleep timing"],
  },
  {
    year:1972, topic:"pituitary", kind:"Paper", title:"A full day of GH measurements",
    finding:"Finkelstein and colleagues sampled blood every 30 minutes for 24 hours. The profiles showed distinct episodes of GH release that a single sample could miss.",
    source:record("finkelstein-gh-secretion-1972","Journal of Clinical Endocrinology & Metabolism"), related:["/assays?topic=biology","Biological variation"],
  },
  {
    year:1978, topic:"igf", kind:"Paper", title:"The sequence of human IGF-1",
    finding:"Rinderknecht and Humbel determined the amino acid sequence of IGF-1 isolated from human serum and compared it with proinsulin.",
    source:pubmed(632300), related:["/molecule/igf-1-vs-igf-2","Compare the IGF sequences"],
  },
  {
    year:1979, topic:"recombinant", kind:"Paper", title:"Recombinant human GH",
    finding:"Goeddel and colleagues published their report on producing human GH using recombinant DNA. The US approval of Protropin followed in 1985.",
    source:record("goeddel-1979","Nature · PubMed 386136"), related:["/archive/recombinant-revolution","The Recombinant Revolution"],
  },
  {
    year:1985, topic:"recombinant", kind:"FDA approval", title:"US approval of Protropin",
    finding:"The FDA records October 17, 1985 as the initial approval date for Protropin (somatrem). The linked FDA list documents that earlier decision in its application history.",
    source:record("fda-withdrawn-biologics-2020","FDA · NDA 019107"), related:["/molecule/191-vs-192","Compare somatrem and somatropin"],
  },
  {
    year:1987, topic:"structure", kind:"Paper", title:"A link between receptor and carrier",
    finding:"In rabbits, researchers found matching amino-terminal sequences in the liver GH receptor and a serum binding protein. They also reported receptor sequences for rabbits and humans.",
    source:pubmed(2825030), related:["/molecule/ghbp","Growth hormone binding protein"],
  },
  {
    year:1989, topic:"assays", kind:"Paper", title:"Different assays, different readings",
    finding:"Celniker and colleagues compared six commercial immunoassays. The same serum samples yielded different GH concentrations across methods.",
    source:record("celniker-gh-immunoassays-1989","Journal of Clinical Endocrinology & Metabolism"), related:["/assays?hormone=gh&topic=methods","Compare assay methods"],
  },
  {
    year:1991, topic:"structure", kind:"Paper", title:"IGF-1 in solution",
    finding:"Researchers used nuclear magnetic resonance (NMR) and molecular modeling to study the shape of human IGF-1 in solution. The atlas pairs this model with a crystal structure.",
    source:pubmed(2036417), related:["/molecule/compare?left=1GZR&right=2GF1","Compare the two IGF-1 models"],
  },
  {
    year:1992, topic:"structure", kind:"Paper", title:"One hormone, two receptor chains",
    finding:"The crystal structure showed a single GH molecule bound to the extracellular portions of two receptors. The structure captured the binding interface outside the cell.",
    source:pubmed(1549776), related:["/molecule/structures?entry=3HHR","Inspect 3HHR in 3D"],
  },
  {
    year:1994, topic:"igf", kind:"Paper", title:"IGF-1 across development",
    finding:"A study of 1,030 healthy participants showed how serum IGF-1 varied with age and pubertal stage. The findings put an individual concentration in the context of development.",
    source:record("juul-igf1-1030-1994","Journal of Clinical Endocrinology & Metabolism"), related:["/assays?hormone=igf1&topic=biology","IGF-1 and development"],
  },
  {
    year:1995, topic:"structure", kind:"Paper", title:"An ensemble of IGF-2 structures",
    finding:"An NMR study described human IGF-2 in solution. The associated 1IGL entry contains 20 models consistent with the experimental observations.",
    source:pubmed(7739048), related:["/molecule/ensemble","Explore the IGF-2 ensemble"],
  },
  {
    year:1998, topic:"structure", kind:"Paper", title:"A single receptor in the G120R complex",
    finding:"The crystal structure of the G120R growth hormone variant showed one bound extracellular receptor domain. Both the sequence and the number of receptors differ from the 1992 complex.",
    source:pubmed(9571026), related:["/molecule/contacts","Compare receptor contacts"],
  },
  {
    year:2001, topic:"assays", kind:"WHO standard", title:"Somatropin standard 98/574",
    finding:"WHO established 98/574 as its second international standard for somatropin, replacing 88/624. Its instructions cover calibration of both potency assays and diagnostic immunoassays.",
    source:record("nibsc-98-574","NIBSC · 98/574 (PDF)"), related:["/assays?hormone=gh&topic=standards","GH reference materials"],
  },
  {
    year:2011, topic:"assays", kind:"Consensus", title:"Comparing GH and IGF-1 assays",
    finding:"An international consensus examined why GH and IGF-1 measurements vary between laboratories, including differences in antibodies, calibration and binding protein interference.",
    source:record("clemmons-assay-consensus-2011","Clinical Chemistry"), related:["/assays?topic=methods","Explore methods and interference"],
  },
  {
    year:2015, topic:"igf", kind:"Paper", title:"An inherited IGF2 variant",
    finding:"Researchers described growth restriction in four relatives who inherited an IGF2 variant from their fathers. The observations came from one family.",
    source:record("igf2-growth","New England Journal of Medicine"), related:["/claims/igf2-development","Read the evidence limits"],
  },
  {
    year:2020, topic:"assays", kind:"WHO standard", title:"IGF-1 standard 19/166",
    finding:"WHO established 19/166 as its second international standard for recombinant human IGF-1. It replaced 02/254 as the reference material for immunoassay calibration.",
    source:record("nibsc-19-166","NIBSC · 19/166 (PDF)"), related:["/assays?hormone=igf1&topic=standards","IGF-1 calibration"],
  },
];

export const timelineList = {
  "@context":"https://schema.org",
  "@type":"ItemList",
  name:timelineTitle,
  numberOfItems:milestones.length,
  itemListElement:milestones.map((m,i)=>({
    "@type":"ListItem",position:i+1,name:m.year+" — "+m.title,
    url:canonicalUrl(timelinePath)+"#year-"+m.year,
  })),
};
