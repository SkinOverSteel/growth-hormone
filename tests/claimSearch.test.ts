import { expect, it } from "vitest";
import { claimWords, matchesClaim } from "../src/lib/claimSearch";

const words = claimWords("In adults with growth hormone deficiency, IGF-1 rose. Limits: 24 adults");

it("matches every term by word start, in any order and case", () => {
  expect(matchesClaim(words, "DEFIC adult")).toBe(true);
  expect(matchesClaim(words, "igf-1")).toBe(true);
  expect(matchesClaim(words, "igf1")).toBe(true);
  expect(matchesClaim(words, "adults children")).toBe(false);
  expect(matchesClaim(words, "ficiency")).toBe(false);
});

it("treats GH and growth hormone alike, including while typing", () => {
  for (const q of ["gh deficiency", "hGH", "growth hormone", "growth hormon", "human growth hormone"])
    expect(matchesClaim(words, q), q).toBe(true);
  expect(matchesClaim(claimWords("GH pulses"), "growth hormone pulses")).toBe(true);
});

it("shows everything for a blank query", () => {
  expect(matchesClaim(words, "  ")).toBe(true);
});
