import { atlasSections } from "./atlas";
import { molecularPages } from "./molecularPages";
import { timelinePath, timelineTitle } from "./scientificTimeline";

export const hub = {
  url: "/discover",
  title: "Scientific Discovery Hub",
  text: "Explore human growth hormone through molecular atlases, interactive 3D structures, physiology diagrams, clinical trials and original sources.",
};

type Resource = {url:string; title:string; text:string; keywords?:string};
export const groups: {title:string; entries:Resource[]}[] = [
  ...atlasSections.map((section,i)=>({
    title:section.title,
    entries:i===0 ? [molecularPages.find(p=>p.url==="/molecule")!,...section.entries] : section.entries,
  })),
  { title:"Measurement and clinical records", entries:[
    {url:"/assays",title:"GH and IGF-1 assays",text:"Compare laboratory methods and the limits of individual measurements."},
    {url:"/trials",title:"Trials Observatory",text:"Browse registered studies by condition, intervention and results status.",keywords:"clinical trials NCT"},
    {url:"/products",title:"Product directory",text:"Compare US products and follow links to prescribing information."},
    {url:"/trials/results/none",title:"Missing Results Index",text:"Find trials without posted registry results."},
  ]},
  { title:"Evidence and history", entries:[
    {url:"/claims",title:"Claims by evidence tier",text:"Read individual findings, their limits and the sources behind them."},
    {url:"/sources",title:"Source library",text:"Look up cited papers, labels and reference records."},
    {url:"/methodology",title:"Methodology",text:"See how the reference assigns evidence tiers."},
    {url:timelinePath,title:timelineTitle,text:"Trace discoveries through dated papers and archival records."},
    {url:"/archive",title:"Historical archive",text:"Read the history of growth hormone research and regulation."},
  ]},
];

export const resources=groups.flatMap(g=>g.entries);

export const paths=[
  { question:"Where does GH bind?", steps:[
    ["/molecule/structures","Rotate the complex"],
    ["/molecule/contacts","Compare receptor contacts"],
    ["/molecule/provenance","Check the coordinates"],
  ]},
  { question:"How does the signal travel?", steps:[
    ["/axis","Map the GH/IGF-1 axis"],
    ["/molecule/signaling","Follow receptor signaling"],
    ["/molecule/igfbp","Explore IGF transport"],
  ]},
  { question:"What supports a claim?", steps:[
    ["/methodology","Read the evidence tiers"],
    ["/claims","Examine a claim"],
    ["/sources","Find the original source"],
  ]},
] as const;
