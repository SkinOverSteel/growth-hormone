import { adultPage, childhoodPage, glossaryPage, healthPage, undiagnosedPage } from "./glossary";
import { atlasSections } from "./atlas";
import { molecularPages } from "./molecularPages";
import { timelinePath, timelineTitle } from "./scientificTimeline";

export const hub = {
  url: "/discover",
  title: "Scientific Discovery Hub",
  text: "Explore human growth hormone through molecular atlases, interactive 3D structures, physiology diagrams, clinical trials and original sources.",
};

export const functionAtlas = {
  title:"Sexual Function Molecular Atlas",
  url:"/sexual-health/atlas",
  text:"Trace nitric oxide and cGMP signaling, compare PDE5 activity with inhibition and explore how blood flow changes during an erection.",
  keywords:"vascular physiology erectile function NO sGC phosphodiesterase smooth muscle calcium GH IGF-1",
};

type Resource = {url:string; title:string; text:string; keywords?:string};
export const groups: {title:string; entries:Resource[]}[] = [
  ...atlasSections.map((section,i)=>({
    title:section.title,
    entries:i===0 ? [molecularPages.find(p=>p.url==="/molecule")!,...section.entries] : section.entries,
  })),
  { title:"Measurement and clinical records", entries:[
    adultPage,
    childhoodPage,
    undiagnosedPage,
    healthPage,
    functionAtlas,
    {url:"/assays",title:"GH and IGF-1 assays",text:"Compare laboratory methods and the limits of individual measurements."},
    {url:"/trials",title:"Trials Observatory",text:"Browse registered studies by condition, intervention and results status.",keywords:"clinical trials NCT"},
    {url:"/products",title:"Product directory",text:"Compare US products and follow links to prescribing information."},
    {url:"/trials/results/none",title:"Missing Results Index",text:"Find trials without posted registry results."},
  ]},
  { title:"Evidence and history", entries:[
    glossaryPage,
    {url:"/claims",title:"Claims by evidence tier",text:"Read individual findings, their limits and the sources behind them."},
    {url:"/sources",title:"Source library",text:"Look up cited papers, labels and reference records."},
    {url:"/methodology",title:"Methodology",text:"See how the reference assigns evidence tiers."},
    {url:timelinePath,title:timelineTitle,text:"Trace discoveries through dated papers and archival records."},
    {url:"/archive",title:"Historical archive",text:"Read the history of growth hormone research and regulation."},
  ]},
];

export const resources=groups.flatMap(g=>g.entries);

export const paths=[
  { id:"binding", question:"Where does GH bind?", steps:[
    ["/molecule/structures","Rotate the complex","Select 3HHR and rotate the model until you can distinguish GH from the receptor chains."],
    ["/molecule/contacts","Compare receptor contacts","Choose one contact in 3HHR and check whether it also appears in 1A22."],
    ["/molecule/provenance","Check the coordinates","Find the experimental method and the gaps in coordinate coverage for the structure you viewed."],
  ]},
  { id:"signaling", question:"How does the signal travel?", steps:[
    ["/axis","Map the GH/IGF-1 axis","Trace the route from the pituitary to the liver, then follow the feedback loop."],
    ["/molecule/signaling","Follow receptor signaling","Follow the diagram from receptor binding to JAK2 and STAT5."],
    ["/molecule/igfbp","Explore IGF transport","Choose two binding proteins and compare their roles in IGF transport."],
  ]},
  { id:"evidence", question:"What supports a claim?", steps:[
    ["/methodology","Read the evidence tiers","Choose one evidence tier and identify what it tells you about a source."],
    ["/claims","Examine a claim","Find a claim in that tier. Read its limits and note the title of a cited source."],
    ["/sources","Find the original source","Find the title you noted and compare the source with the wording of the claim."],
  ]},
] as const;
