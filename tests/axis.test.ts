import { readFileSync } from "node:fs";
import { regionsOfAxis, axisSources } from "../src/lib/axis";
import { expect, it } from "vitest";
import { getClaim, getSource, moleculeClaims, uniqueSources } from "../src/lib/data";

const ids = ["axis-ghrh", "axis-somatostatin", "axis-gh-pulses", "axis-igf1-production", "axis-igf1-feedback"];

it("exposes the axis claims in linked sections with citation and claim links", () => {
  const page = readFileSync(new URL("../src/pages/axis.astro", import.meta.url), "utf8");
  const linked = regionsOfAxis.flatMap(region => region.claims.map(c => c.id));
  for (const id of ids) expect(linked).toContain(id);
  expect(page).toContain("regionsOfAxis.map");
  expect(page).toMatch(/<details\b[^>]*>\s*<summary>/);
  expect(page).toContain("/claims/${claim.id}");
  expect(page).toContain("/sources/${key}");
  expect(page).toContain("<CitationFootnote");
});

it("grounds both regulatory inputs, the pituitary pulse, IGF-1 production and feedback in adult physiology", () => {
  for (const id of ids) {
    const claim = getClaim(id);
    expect(claim?.limits, id).toMatch(/adult/i);
    expect(claim?.sources.map(getSource).map(source => source.url)).toContain("https://www.ncbi.nlm.nih.gov/books/NBK279056/");
  }
});

it("links every axis claim once and resolves the sources used for review dates", () => {
  const ids = regionsOfAxis.flatMap(region => region.claims.map(claim => claim.id));
  expect(ids.sort()).toEqual(moleculeClaims().map(c => c.id).filter(id => id.startsWith("axis-")).sort());
  expect(uniqueSources(axisSources).map(s => s.id)).toEqual(axisSources);
});

it("keeps separate destinations for local action, transport and feedback", () => {
  expect(regionsOfAxis.map(r => r.id)).toEqual(["control", "release", "liver", "tissues", "transport", "feedback"]);
});
