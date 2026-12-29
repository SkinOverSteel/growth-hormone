import { expect, it } from "vitest";
import { getSource } from "../src/lib/data";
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
