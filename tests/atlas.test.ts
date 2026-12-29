import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { atlasEntries, atlasList, atlasNeighbors, evidenceGroups } from "../src/lib/atlas";
import { moleculeClaims } from "../src/lib/data";
import { molecularPages } from "../src/lib/molecularPages";
import { canonicalUrl } from "../src/lib/seo";

it("lists every explorer and the axis exactly once, in visible order", () => {
  const expected = molecularPages.map(p => p.url).filter(url => url !== "/molecule");
  const urls = atlasEntries.map(p => p.url);
  expect([...urls].sort()).toEqual([...expected, "/axis"].sort());
  expect(atlasList.itemListElement.map(p => p.url)).toEqual(urls.map(url => canonicalUrl(url)));
  expect(atlasList.itemListElement.map(p => p.position)).toEqual(urls.map((_, i) => i + 1));
});

it("connects the reading order in both directions without self links", () => {
  atlasEntries.forEach(({url}, index) => {
    const { previous, next } = atlasNeighbors(url);
    expect(previous).toBe(atlasEntries[index - 1]);
    expect(next).toBe(atlasEntries[index + 1]);
    const page = readFileSync(new URL(`../src/pages${url}.astro`, import.meta.url), "utf8");
    expect(page, url).toContain("<MolecularNav");
  });
});

it("groups every molecular claim exactly once and retains future records", () => {
  const claims = moleculeClaims();
  const groups = evidenceGroups(claims);
  expect(groups.flatMap(g => g.records.map(r => r.id)).sort()).toEqual(claims.map(c => c.id).sort());
  expect(groups.some(g => g.title === "Other molecular evidence")).toBe(false);
  const extra = { ...claims[0], id: "future-record" };
  expect(evidenceGroups([extra])[0].records).toEqual([extra]);
});
