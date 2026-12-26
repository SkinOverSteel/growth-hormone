import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { getClaim, getSource } from "../src/lib/data";

const ids = ["axis-ghrh", "axis-somatostatin", "axis-gh-pulses", "axis-igf1-production", "axis-igf1-feedback"];

it("exposes the axis claims through native disclosures with citation and claim links", () => {
  const page = readFileSync(new URL("../src/pages/axis.astro", import.meta.url), "utf8");
  for (const id of ids) expect(page).toContain(`"${id}"`);
  expect(page).toMatch(/<details\b[^>]*>\s*<summary>/);
  expect(page).toContain("/claims/${claim.id}");
  expect(page).toContain("/sources/${id}");
  expect(page).toContain("<CitationFootnote");
});

it("grounds both regulatory inputs, the pituitary pulse, IGF-1 production and feedback in adult physiology", () => {
  for (const id of ids) {
    const claim = getClaim(id);
    expect(claim?.limits, id).toMatch(/adult/i);
    expect(claim?.sources.map(getSource).map(source => source.url)).toContain("https://www.ncbi.nlm.nih.gov/books/NBK279056/");
  }
});
