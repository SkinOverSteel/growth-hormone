import { expect, it } from "vitest";
import { regionsOfAxis, axisSources } from "../src/lib/axis";
import { moleculeClaims, uniqueSources } from "../src/lib/data";

it("links every axis claim once and resolves the sources used for review dates", () => {
  const ids = regionsOfAxis.flatMap(region => region.claims.map(claim => claim.id));
  expect(ids.sort()).toEqual(moleculeClaims().map(c => c.id).filter(id => id.startsWith("axis-")).sort());
  expect(uniqueSources(axisSources).map(s => s.id)).toEqual(axisSources);
});

it("keeps separate destinations for local action, transport and feedback", () => {
  expect(regionsOfAxis.map(r => r.id)).toEqual(["control", "release", "liver", "tissues", "transport", "feedback"]);
});
