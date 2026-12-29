import { expect, it } from "vitest";
import { assayClaims, assayTopics, assaySources } from "../src/lib/assayExplorer";
import { filterUrl, readFilters } from "../src/lib/assayFilters";
import { GET } from "../src/pages/search-index.json";
import { search } from "../src/lib/search";

const ids = assayTopics.map(t=>t.id);

it("places every assay claim once and preserves the original citation numbers",()=>{
  const placed = assayTopics.flatMap(t=>[...t.gh,...t.igf1]).flatMap(g=>g.claims);
  expect(placed.map(c=>c.id).sort()).toEqual(assayClaims.map(c=>c.id).sort());
  expect(assaySources.map(s=>s.id)).toEqual([...new Set(assayClaims.flatMap(c=>c.sources))]);
  for(const topic of assayTopics){
    expect(topic.gh.flatMap(g=>g.claims).every(c=>/^(gh-|somatropin-)/.test(c.id))).toBe(true);
    expect(topic.igf1.flatMap(g=>g.claims).every(c=>c.id.startsWith("igf1-"))).toBe(true);
  }
});

it("round trips shareable selections, clears obsolete citations and preserves unrelated parameters",()=>{
  const base = new URL("https://growth-hormone.com/assays?from=atlas#cite-5");
  for(const hormone of ["both","gh","igf1"]) for(const topic of ["all",...ids]){
    const link = filterUrl(base,hormone,topic);
    expect(readFilters(link.searchParams,ids)).toEqual({hormone,topic});
    expect(filterUrl(link,"both","all").search).toBe("?from=atlas");
    expect(link.hash).toBe("");
    expect(assayTopics.filter(t=>topic==="all" || topic===t.id)
      .flatMap(t=>hormone==="both"?[...t.gh,...t.igf1]:hormone==="gh"?t.gh:t.igf1)
      .flatMap(g=>g.claims).length).toBeGreaterThan(0);
  }
  expect(readFilters(new URLSearchParams("hormone=x&topic=zzz"),ids)).toEqual({hormone:"both",topic:"all"});
});

it("discovers the explorer by method, analyte and standard code",async()=>{
  const entries = await (await GET({} as Parameters<typeof GET>[0])).json();
  for (const term of ["assays","GH assay","IGF-1 calibration","98/574","19/166","80/505"]){
    const pages = search(entries,term).find(g=>g.label==="Pages");
    expect(pages?.items.map(item=>item.url),term).toContain("/assays");
  }
});
