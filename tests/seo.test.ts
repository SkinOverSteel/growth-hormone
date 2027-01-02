import { describe, expect, it } from "vitest";
import { canonicalUrl, datasetLd, jsonLdGraph, medicalWebPageLd, OG_IMAGE } from "../src/lib/seo";
import { isCurrentPath, NAV_GROUPS } from "../src/lib/nav";

describe("seo helpers", () => {
  it("builds canonical URLs on the public origin", () => {
    expect(canonicalUrl("/")).toBe("https://growth-hormone.com/");
    expect(canonicalUrl("/claims", "?topic=assays")).toBe(
      "https://growth-hormone.com/claims?topic=assays",
    );
  });

  it("keeps the default Open Graph image on the public origin", () => {
    expect(OG_IMAGE).toBe("https://growth-hormone.com/og.png");
  });

  it("emits MedicalWebPage and Dataset nodes", () => {
    const page = medicalWebPageLd({
      name: "Molecule",
      description: "Molecule claims for human growth hormone, restated from the data layer.",
      path: "/molecule",
      lastReviewed: "2026-12-24",
    });
    const dataset = datasetLd({
      name: "Growth hormone molecule claims",
      description: "Molecule claims for human growth hormone, restated from the data layer.",
      path: "/molecule",
    });
    expect(page["@type"]).toBe("MedicalWebPage");
    expect(dataset["@type"]).toBe("Dataset");
    const graph = jsonLdGraph([page, dataset]);
    expect(graph["@graph"]).toHaveLength(2);
  });
});

describe("primary navigation", () => {
  it("keeps every existing primary link in a group", () => {
    expect(NAV_GROUPS.flatMap((group) => group.links.map((link) => link.href))).toEqual([
      "/products",
      "/claims",
      "/sources",
      "/archive",
      "/updates",
      "/discover",
      "/glossary",
      "/molecule",
      "/axis",
      "/assays",
      "/trials",
      "/adult-treatment",
      "/childhood-treatment",
      "/without-diagnosis",
      "/sexual-health",
      "/calculators",
    ]);
  });

  it("marks nested product and calculator paths as current", () => {
    expect(isCurrentPath("/products/history", "/products")).toBe(true);
    expect(isCurrentPath("/calculators/reconstitution", "/calculators")).toBe(true);
    expect(isCurrentPath("/claims", "/")).toBe(false);
  });
});
