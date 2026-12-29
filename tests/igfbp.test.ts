import { expect, it } from "vitest";
import { proteins, igfbpSources, domainClaim } from "../src/lib/igfbp";
import { moleculeClaims, uniqueSources } from "../src/lib/data";
import { molecularPages } from "../src/lib/molecularPages";

it("matches all six mature lengths and keeps tissue RNA tied to the correct gene", () => {
  expect(proteins.map(p => p.length)).toEqual([234, 289, 264, 237, 252, 216]);
  proteins.forEach((p, i) => {
    expect(p.id).toBe("igfbp" + (i + 1));
    expect(p.profile.statement).toContain(String(p.length));
    expect(p.tissue.sources).toEqual(["hpa-" + p.id]);
    expect(uniqueSources(p.tissue.sources)[0].url).toContain("-" + p.id.toUpperCase() + "/tissue");
    expect(p.role.statement).toContain(p.name);
  });
});

it("covers the sourced family records and has a single discovery route", () => {
  const records = [domainClaim, ...proteins.flatMap(p => [p.profile, p.role, p.tissue])];
  expect(records.map(c => c.id).sort()).toEqual(moleculeClaims().map(c => c.id).filter(id => id.startsWith("igfbp")).sort());
  expect(uniqueSources(igfbpSources)).toHaveLength(9);
  expect(molecularPages.filter(p => p.url === "/molecule/igfbp")).toHaveLength(1);
});
