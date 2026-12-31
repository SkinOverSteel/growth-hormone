import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { claims, getClaim, getSource } from "../src/lib/data";
import { resources } from "../src/lib/discovery";
import { glossaryPage, healthPage, terms } from "../src/lib/glossary";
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
