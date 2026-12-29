import { expect, it } from "vitest";
import { GET } from "../src/pages/search-index.json";

const entries = await (await GET({} as Parameters<typeof GET>[0])).json();

it('finds the investigation from compact and hyphenated MK codes', async () => {
  const { search } = await import('../src/lib/search');
  for (const term of ['MK677','MK-0677','CJC1295']) {
    expect(search(entries,term).flatMap(g=>g.items.map(i=>i.url))).toContain('/archive/secretagogue-boom');
  }
});

it("groups compact matches across punctuation variants and ranks trial IDs first", async () => {
  const { search } = await import("../src/lib/search");
  expect(search(entries, "NCT02092077")[0].items[0].url).toBe("/trials/nct-02092077");
  expect(search(entries, "IGF1")).toEqual(search(entries, "IGF-1"));
  for (const query of ["IGF1", "GH", "somatropin", "assays"]) {
    const groups = search(entries, query);
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
      expect(group.items.length).toBeLessThanOrEqual(3);
      for (const item of group.items) {
        expect(item.context.length).toBeLessThan(100);
        expect(item.context).not.toContain(item.title);
      }
    }
  }
  expect(search(entries, "  - ")).toEqual([]);
});

it("ranks an exact brand before source mentions and suppresses duplicate destinations", async () => {
  const { search } = await import("../src/lib/search");
  const groups = search([...entries, ...entries], "Genotropin");
  expect(groups[0].label).toBe("Products");
  expect(groups[0].items.map(hit => hit.url)).toEqual(["/products/genotropin"]);
  expect(groups[0].items[0].context).toMatch(/^somatropin/i);
});

it("finds both comparisons without displacing the exact brand record", async () => {
  const { search } = await import("../src/lib/search");
  const pages = (query: string) => search(entries, query)
    .find(group => group.label === "Pages")?.items.map(item => item.url) ?? [];
  for (const query of ["HGH", "191aa", "192 AA", "191-aa", "somatrem", "Protropin", "HGH 192aa"]) {
    expect(pages(query)).toContain("/molecule/191-vs-192");
  }
  expect(pages("HGH")).toContain("/molecule");
  expect(pages("20 kDa")).toContain("/molecule/variants");
  expect(pages("printable plate")).toContain("/molecule/plate");
  expect(search(entries,"Protropin")[0].label).toBe("Products");
});

it('finds the architecture comparison while preserving brand matches', async () => {
  const { search } = await import('../src/lib/search');
  for (const term of ['Ngenla','Skytrofa','Sogroya','somapacitan','peptide fusion','albumin binding']) {
    const groups = search(entries, term);
    expect(groups.find(g => g.label === 'Pages')?.items.map(i => i.url)).toContain('/molecule/products');
    if (['Ngenla','Skytrofa','Sogroya'].includes(term)) {
      expect(groups[0].items[0].url).toBe('/products/' + term.toLowerCase());
    }
  }
});

it('finds the receptor pathway by structure and signaling proteins', async () => {
  const { search } = await import('../src/lib/search');
  for (const term of ['3HHR', 'GHR', 'JAK2', 'STAT5', 'receptor binding']) {
    const pages = search(entries, term).find(group => group.label === 'Pages');
    expect(pages?.items.map(item => item.url)).toContain('/molecule/signaling');
  }
});

it('finds the endocrine atlas by tissue, signal and carrier', async () => {
  const { search } = await import('../src/lib/search');
  for (const term of ['GH pulses', 'IGFBP-3', 'IGFBP3', 'somatostatin', 'paracrine', 'ternary complex']) {
    const pages = search(entries, term).find(group => group.label === 'Pages');
    expect(pages?.items.map(item => item.url)).toContain('/axis');
  }
});

it("finds each IGFBP by protein or gene name", async () => {
  const { search } = await import("../src/lib/search");
  for (let n = 1; n <= 6; n++) {
    for (const term of ["IGFBP-" + n, "IGFBP" + n]) {
      const pages = search(entries, term).find(group => group.label === "Pages");
      expect(pages?.items.map(item => item.url)).toContain("/molecule/igfbp");
    }
  }
});

it("finds the IGF comparison by growth factor, receptor and structure", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["IGF-1", "IGF2", "IGF-II", "IGF1R", "IGF2R", "IR-A", "1GZR", "1IGL"]) {
    const pages = search(entries, term).find(group => group.label === "Pages");
    expect(pages?.items.map(item => item.url), term).toContain("/molecule/igf-1-vs-igf-2");
  }
});

it("finds the atlas directory without duplicating the axis", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["molecular atlas", "atlas directory", "molecular evidence"]) {
    const pages = search(entries, term).find(group => group.label === "Pages");
    expect(pages?.items.map(item => item.url), term).toContain("/molecule");
  }
  expect(entries.filter((item: { url: string }) => item.url === "/axis")).toHaveLength(1);
});

it("finds the structural explorer by each deposited entry", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["3D explorer", "3HHR", "1GZR", "1IGL", "residue inspector", "receptor contacts", "1HGU", "1A22", "2GF1", "G120R"]) {
    const pages = search(entries, term).find(group => group.label === "Pages");
    expect(pages?.items.map(item => item.url), term).toContain("/molecule/structures");
  }
});

it("finds the comparative viewer by overlay and coverage", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["comparative 3D", "IGF overlay", "coordinate coverage", "side by side"]) {
    const pages = search(entries,term).find(g => g.label === "Pages");
    expect(pages?.items.map(item => item.url),term).toContain("/molecule/compare");
  }
});

it("finds structural provenance by file type and method", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["structural provenance","PDB CSV","NMR models","coordinate gaps","structural downloads"]) {
    const pages = search(entries,term).find(group => group.label === "Pages");
    expect(pages?.items.map(item => item.url),term).toContain("/molecule/provenance");
  }
});

it("finds the receptor by accession and motif", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["P10912","GHR topology","Box 1 motif","GHR","JAK2"]) {
    const pages = search(entries,term).find(group => group.label === "Pages");
    expect(pages?.items.map(item => item.url),term).toContain("/molecule/receptor");
  }
});

it("finds GHBP separately from the IGF carriers", async () => {
  const { search } = await import("../src/lib/search");
  for (const term of ["GHBP", "growth hormone binding protein", "receptor shedding", "bound GH"]) {
    const pages = search(entries,term).find(group => group.label === "Pages");
    expect(pages?.items.map(item => item.url),term).toContain("/molecule/ghbp");
  }
});

it("finds the pulse explorer by sleep and sampling terms",async()=>{
  const { search } = await import("../src/lib/search");
  for(const term of ["GH pulses","pulsatility","deep sleep","random GH","GH sampling"]){
    const pages = search(entries,term).find(group=>group.label==="Pages");
    expect(pages?.items.map(item=>item.url),term).toContain("/molecule/pulsatility");
  }
});
