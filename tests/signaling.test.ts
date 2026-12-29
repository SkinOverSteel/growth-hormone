import { expect, it } from "vitest";
import { stages, signalingSources, signalingPath } from "../src/lib/signaling";
import { molecularPages } from "../src/lib/molecularPages";
import { uniqueSources } from "../src/lib/data";

it("separates crystal evidence from intracellular signaling", () => {
  expect(stages.map(stage => stage.id)).toEqual(["binding", "membrane", "jak2", "stat5"]);
  expect(stages[0].claim.sources).toEqual(["rcsb-3hhr"]);
  for (const stage of stages.slice(1)) {
    expect(stage.claim.sources).toContain("gh-gene-regulation");
    expect(stage.claim.sources).not.toContain("rcsb-3hhr");
  }
  expect(uniqueSources(signalingSources)).toHaveLength(2);
  expect(molecularPages.filter(page => page.url === signalingPath)).toHaveLength(1);
});
