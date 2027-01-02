import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { keyLimits } from "../src/lib/keyLimits";
import { claims, getClaim, getSource } from "../src/lib/data";
import { resources } from "../src/lib/discovery";
import { adultPage, childhoodPage, glossaryPage, healthPage, terms } from "../src/lib/glossary";
import { GET } from "../src/pages/search-index.json.ts";
import { search } from "../src/lib/search";

it("connects each unique glossary anchor to an atlas and a sourced claim",()=>{
  const destinations=new Set(resources.map(r=>r.url));
  expect(destinations.has(glossaryPage.url)).toBe(true);
  expect(destinations.has(healthPage.url)).toBe(true);
  expect(new Set(terms.map(t=>t.slug)).size).toBe(terms.length);
  for(const term of terms){
    expect(destinations.has(term.atlas)).toBe(true);
    expect(term.claim.sources.length).toBeGreaterThan(0);
    for(const id of term.claim.sources) expect(getSource(id).url).toMatch(/^https?:/);
  }
});

it("finds a specific glossary anchor and the clinical guide through site search",async()=>{
  const entries=await (await GET({} as never)).json();
  const results=(q:string)=>search(entries,q).flatMap(g=>g.items.map(i=>i.url));
  for(const term of terms) expect(results(term.name+" definition")).toContain(term.url);
  for(const q of ["BPC-157","penis enhancement","premature ejaculation","PDE5"])
    expect(results(q)).toContain(healthPage.url);
});

it("renders every sexual health claim on a page, with limits on record",()=>{
  const text=["sexual-health","sexual-health/atlas"].map(p=>
    readFileSync(new URL(`../src/pages/${p}.astro`,import.meta.url),"utf8")).join("\n");
  const used=new Set([...text.matchAll(/<ClaimText id="([^"]+)"/g)].map(m=>m[1]));
  for(const id of used) expect(getClaim(id),id).toBeDefined();
  const health=claims.filter(c=>c.topic==="sexual_health");
  expect(health.length).toBeGreaterThan(0);
  for(const claim of health){
    expect(used.has(claim.id),claim.id).toBe(true);
    expect(claim.limits,claim.id).toBeTruthy();
  }
  // Research citations belong in data/sources.json, not in page markup.
  expect(text).not.toMatch(/pubmed|pmc\.ncbi|uroweb|fda\.gov/);
});

it("shows the nitrate warning on both sexual health pages",()=>{
  for(const p of ["sexual-health","sexual-health/atlas"]){
    const text=readFileSync(new URL(`../src/pages/${p}.astro`,import.meta.url),"utf8");
    expect(text).toMatch(/<ClaimText id="pde5-nitrate-contraindication"[^>]* warning/);
  }
});

it("shows every childhood height and safety claim in the guide, with limits",()=>{
  const text=readFileSync(new URL("../src/pages/childhood-treatment.astro",import.meta.url),"utf8");
  const used=[...text.matchAll(/<ClaimText id="([^"]+)" limits( warning)? \/>/g)].map(m=>m[1]);
  // Every claim must request its limits, and none may repeat.
  expect(used.length).toBe(text.match(/<ClaimText /g)?.length);
  expect(new Set(used).size).toBe(used.length);
  const sources=["height-trial-2021","real4-trial-2022","ighd-adult-height-2025",
    "belgian-first-year-response-2019","saghe-mortality-2020","saghe-cancer-2017","saghe-france-2012",
    "ccss-second-neoplasms-2006",
    "turner-canadian-trial-2005","turner-placebo-trial-2011","turner-cochrane-2007","turner-psychosocial-2019",
    "iss-placebo-trial-2004","iss-adult-height-review-2011","iss-cochrane-2007","iss-psychological-trial-2004","gh-cancer-survivor-consensus-2022","kigs-full-cohort-2022"];
  const labelWarnings=["systemic-reactions","intracranial-hypertension","slipped-epiphysis",
    "scoliosis-progression","glucose-tolerance","pancreatitis","prader-willi-deaths"].map(n=>`somatropin-${n}`);
  const expected=claims.filter(c=>c.sources.some(s=>sources.includes(s))
    ||/^(ghd-children|somatrogon-children|sga|prader-willi|somapacitan-sga)-/.test(c.id)
    ||labelWarnings.includes(c.id));
  expect(expected.length).toBe(45);
  for(const claim of expected) expect(used,claim.id).toContain(claim.id);
  expect(text).not.toMatch(/pubmed|pmc\.ncbi|mg\/kg/);
});

it("finds the childhood guide through the hub and site search",async()=>{
  expect(resources.map(r=>r.url)).toContain(childhoodPage.url);
  const entries=await (await GET({} as never)).json();
  for(const q of ["childhood treatment","pediatric side effects","small for gestational age","Prader-Willi"])
    expect(search(entries,q).flatMap(g=>g.items.map(i=>i.url)),q).toContain(childhoodPage.url);
});

it("shows every adult treatment claim in the guide, with limits",()=>{
  const text=readFileSync(new URL("../src/pages/adult-treatment.astro",import.meta.url),"utf8");
  const used=[...text.matchAll(/<ClaimText id="([^"]+)" limits( warning)? \/>/g)].map(m=>m[1]);
  expect(used.length).toBe(text.match(/<ClaimText /g)?.length);
  expect(new Set(used).size).toBe(used.length);
  for(const id of used) expect(getClaim(id)?.limits,id).toBeTruthy();
  const adult=/^(adult-gh|ghd-replacement-|somatropin-adult-|(lonapegsomatropin|somapacitan)-adults-|gh-critical-illness|gh-stimulation-)/;
  for(const c of claims.filter(c=>adult.test(c.id))) expect(used,c.id).toContain(c.id);
  // Results in healthy adults stay in their own section.
  const healthy=text.slice(text.indexOf('<section id="healthy">'),text.indexOf('<section id="long-term">'));
  for(const id of ["liu-aging-composition","liu-aging-harms","gh-effects-nondeficient-smaller"])
    expect(healthy).toContain(`id="${id}"`);
  expect(healthy).not.toMatch(/id="(ghd-|adult-)/);
  expect(text).not.toMatch(/pubmed|pmc\.ncbi|mg\/kg/);
});

it("finds the adult guide through the hub and site search",async()=>{
  expect(resources.map(r=>r.url)).toContain(adultPage.url);
  const entries=await (await GET({} as never)).json();
  for(const q of ["adult treatment","anti-aging"])
    expect(search(entries,q).flatMap(g=>g.items.map(i=>i.url)),q).toContain(adultPage.url);
});

const guide=(name:string)=>readFileSync(new URL(`../src/pages/${name}.astro`,import.meta.url),"utf8");

it("keeps use without a diagnosis apart from treatment of a deficiency",()=>{
  const text=guide("without-diagnosis");
  const used=[...text.matchAll(/<ClaimText id="([^"]+)" limits( warning)? \/>/g)].map(m=>m[1]);
  expect(used.length).toBe(text.match(/<ClaimText /g)?.length);
  expect(new Set(used).size).toBe(used.length);
  for(const id of used){
    expect(getClaim(id)?.limits,id).toBeTruthy();
    expect(id).not.toMatch(/^(ghd-|adult-gh)/);
  }
  for(const id of ["fracture-performance","fracture-signal"]) expect(used).toContain(id);
  // Benefit and harm from the same trial appear together.
  for(const c of claims.filter(c=>/^(older-adults-gh|young-adults-gh|nass|tesamorelin)-/.test(c.id)))
    expect(used,c.id).toContain(c.id);
  for(const c of used.map(id=>getClaim(id)!))
    expect(`${c.statement} ${c.limits}`,c.id).not.toMatch(/mg\/kg|\bmg\b|\bmcg\b|\bIU\b/);
});

it("finds the guide on use without a diagnosis through the hub and site search",async()=>{
  expect(resources.map(r=>r.url)).toContain("/without-diagnosis");
  const entries=await (await GET({} as never)).json();
  for(const q of ["anti-aging","bodybuilding","MK-677","peptides"])
    expect(search(entries,q).flatMap(g=>g.items.map(i=>i.url)),q).toContain("/without-diagnosis");
});

it("shows a key limit word for word wherever a guide folds longer limits",()=>{
  for(const [id,key] of Object.entries(keyLimits)){
    const limits=getClaim(id)?.limits;
    expect(limits,id).toContain(key);
  }
  const pages=["adult-treatment","childhood-treatment","without-diagnosis"].map(guide).join("\n");
  for(const [,id] of pages.matchAll(/<ClaimText id="([^"]+)"/g)){
    const limits=getClaim(id)!.limits!;
    if(limits.split(/(?<=\.)\s+(?=[A-Z])/).length>2) expect(keyLimits[id],id).toBeTruthy();
  }
});

it("links the condition finder to sections that exist",()=>{
  for(const name of ["adult-treatment","childhood-treatment","without-diagnosis"]){
    const text=guide(name);
    for(const [,id] of text.matchAll(/href="#([^"]+)"/g)) expect(text,`${name}#${id}`).toContain(`id="${id}"`);
  }
});
