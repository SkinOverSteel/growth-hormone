import { adultPage, childhoodPage, glossaryPage, healthPage, terms, undiagnosedPage } from "../lib/glossary";
import { hub, functionAtlas } from "../lib/discovery";
import { axisPage } from "../lib/atlas";
import { regionsOfAxis } from "../lib/axis";
import { molecularPages } from "../lib/molecularPages";
import collections from "../lib/collections.json";
import { features } from "../lib/archive";
import { milestones, timelinePath, timelineTitle, topics } from "../lib/scientificTimeline";
import type { APIRoute } from "astro";
import { claims, moleculeClaims, products, sources, trials } from "../lib/data";

export const prerender = true;

export const GET: APIRoute = () => {
  const assays = claims.filter((claim) => claim.topic === "assays");
  const entries = [
    { ...glossaryPage, type:"Science" },
    { ...functionAtlas, type:"Science" },
    { ...adultPage, type:"Science" },
    { ...childhoodPage, type:"Science" },
    { ...undiagnosedPage, type:"Science" },
    { ...healthPage, type:"Science" },
    { ...hub, type: "Science", keywords: "discover directory guided paths explorers" },
    {type:'History',title:'The Unpublished Files',url:'/archive/unpublished-files',text:'Missing results, journal articles, PubMed and sponsor disclosures.'},
    { type:'History', title:'The GH Graveyard', url:'/archive/gh-graveyard', text:'Somavaratan, VELOCITY, terminated studies and discontinued products.' },
    { type:'History', title:'Historical archive', url:'/archive',text:'US growth hormone history and regulatory documents.' },
    ...features.map(f=>({type:'History',title:f.title,url:`/archive/${f.slug}`,text:`${f.era} · ${f.deck}`,keywords:f.parts.map(p=>`${p.date} ${p.heading} ${p.text}`).join(' ')})),
    { type:'Registry',title:'Missing Results Index',url:'/trials/results/none',text:'Selected trials without registry results.' },
    {
      type: "Science", ...axisPage,
      keywords: "IGFBP3 IGF1 ternary complex " + regionsOfAxis.map(region =>
        [region.name, region.signal, ...region.claims.map(claim => claim.statement)].join(" ")
      ).join(" "),
    },
    { type: "Reference", title: "Research notes and updates", url: "/updates", text: "Publication history and source checks." },
    { type: "Reference", title: "Regulatory timeline", url: "/products/history", text: "US approvals, withdrawals, agency decisions and enforcement actions by date." },
    { type: "Tool", title: "Compare products", url: "/products#compare", text: "US product records side by side." },
    ...molecularPages.map(page => ({
      ...page,
      type: "Science",
      keywords: page.url === "/molecule"
        ? [page.keywords, ...moleculeClaims().map(c => c.statement)].join(" ")
        : page.keywords,
    })),
    {
      type: "Assays",
      title: "GH and IGF-1 assay explorer",
      keywords: "assays GH IGF-1 assay explorer calibration reference standards GHBP IGFBP binding proteins laboratory measurement",
      url: "/assays",
      text: assays.map((claim) => claim.statement).join(" "),
    },
    // The timeline spans multiple subjects. Keep focused pages first on tied matches.
    {
      type:"History",title:timelineTitle,url:timelinePath,
      text:"1956–2020 · GH publications, approvals and assay standards.",
      keywords:"growth hormone research history "+milestones.map(m=>
        [m.year,topics[m.topic],m.title,m.finding,m.source.label].join(" ")).join(" "),
    },
    {
      type: "Products",
      title: "Products",
      url: "/products",
      text: "US growth hormone products, including discontinued and historical records.",
    },
    {
      type: "Claims",
      title: "Claims",
      url: "/claims",
      text: "Individual growth hormone claims, each with an evidence tier and sources.",
    },
    {
      type: "Sources",
      title: "Sources",
      url: "/sources",
      text: "Every source cited by a growth hormone product or claim.",
    },
    {
      type: "Trials",
      title: "Trials Observatory",
      url: "/trials",
      text: "Registered growth hormone and IGF-1 trials from ClinicalTrials.gov records.",
    },
    ...Object.entries(collections).map(([name,ids])=>({type:'Trials',title:name,url:`/trials?${new URLSearchParams({collection:name})}`,text:`${ids.length} studies in the Trials Observatory`})),
    ...products.map((product) => ({
      type: "Product",
      title: product.brand,
      url: `/products/${product.id}`,
      text: `${product.brand} ${product.nonproprietary_name} ${product.labeler} ${product.status}`,
    })),
    ...claims.map((claim) => ({
      type: "Claim",
      title: claim.statement,
      url: `/claims/${claim.id}`,
      text: `${claim.id} ${claim.statement} ${claim.topic} ${claim.tier} ${claim.limits ?? ""}`,
    })),
    ...sources.map((source) => ({
      type: "Source",
      title: source.title,
      url: `/sources/${source.id}`,
      text: `${source.id} ${source.title} ${source.publisher} accessed ${source.accessed}`,
    })),
    ...trials.map((trial) => ({
      type: "Trial",
      title: trial.title,
      url: `/trials/${trial.id}`,
      text: `${trial.id} ${trial.title} ${trial.condition} ${trial.intervention} ${trial.sponsor}`,
    })),
  ];

  entries.push(...terms.map(t=>({
    type:"Science",title:t.name+" definition",url:t.url,text:t.meaning,keywords:"glossary abbreviation",
  })));
  return new Response(JSON.stringify(entries), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
