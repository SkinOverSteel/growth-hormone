import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildDate,
  claims,
  claimsCitingSource,
  claimsForProduct,
  claimsForTrial,
  filterClaims,
  lastmodForSources,
  moleculeClaims,
  newestAccessed,
  newestSourceAccessed,
  parseTierList,
  parseTopicList,
  products,
  productsByStatus,
  productsCitingSource,
  sources,
  trials,
} from "../src/lib/data";
import { formatEventDate, productsWithoutEvents, regulatoryEvents } from "../src/lib/history";
import {
  CLAIM_FIELDS,
  CLAIM_OPTIONAL_FIELDS,
  CLASSES,
  PRODUCT_FIELDS,
  PRODUCT_OPTIONAL_FIELDS,
  SOURCE_FIELDS,
  STATUSES,
  TIERS,
  TOPICS,
  TRIAL_FIELDS,
  TRIAL_OPTIONAL_FIELDS,
  TRIAL_PHASES,
  TRIAL_STATUSES,
} from "../src/types/data";

const validator = readFileSync(new URL("../scripts/validate.mjs", import.meta.url), "utf8");

describe("validator alignment", () => {
  it("uses the same tier, topic, class, and status lists as the validator", () => {
    const list = (name: string) => {
      const match = validator.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);`));
      expect(match?.[1]).toBeDefined();
      return JSON.parse(match![1].replaceAll("'", '"').replace(/,(\s*])/g, "$1")) as string[];
    };
    expect(list("TIERS")).toEqual([...TIERS]);
    expect(list("TOPICS")).toEqual([...TOPICS]);
    expect(list("CLASSES")).toEqual([...CLASSES]);
    expect(list("STATUSES")).toEqual([...STATUSES]);
    expect(list("TRIAL_STATUSES")).toEqual([...TRIAL_STATUSES]);
    expect(list("TRIAL_PHASES")).toEqual([...TRIAL_PHASES]);
  });

  it("lists the same record fields the validator requires", () => {
    for (const field of SOURCE_FIELDS) expect(validator).toContain(field);
    for (const field of PRODUCT_FIELDS) expect(validator).toContain(field);
    for (const field of PRODUCT_OPTIONAL_FIELDS) expect(validator).toContain(field);
    for (const field of CLAIM_FIELDS) expect(validator).toContain(field);
    for (const field of CLAIM_OPTIONAL_FIELDS) expect(validator).toContain(field);
    for (const field of TRIAL_FIELDS) expect(validator).toContain(field);
    for (const field of TRIAL_OPTIONAL_FIELDS) expect(validator).toContain(field);
  });
});

describe("records", () => {
  it("keeps source, product, and claim keys aligned with the typed field lists", () => {
    for (const source of sources) expect(Object.keys(source).sort()).toEqual([...SOURCE_FIELDS].sort());
    for (const product of products) {
      const keys = Object.keys(product);
      for (const field of PRODUCT_FIELDS) expect(keys).toContain(field);
      for (const key of keys) {
        expect([...PRODUCT_FIELDS, ...PRODUCT_OPTIONAL_FIELDS]).toContain(key);
      }
    }
    for (const claim of claims) {
      const keys = Object.keys(claim);
      for (const field of CLAIM_FIELDS) expect(keys).toContain(field);
      for (const key of keys) {
        expect([...CLAIM_FIELDS, ...CLAIM_OPTIONAL_FIELDS]).toContain(key);
      }
    }
    for (const trial of trials) {
      const keys = Object.keys(trial);
      for (const field of TRIAL_FIELDS) expect(keys).toContain(field);
      for (const key of keys) {
        expect([...TRIAL_FIELDS, ...TRIAL_OPTIONAL_FIELDS]).toContain(key);
      }
    }
  });
});

describe("joins", () => {
  it("finds claims and products that cite a source", () => {
    expect(claimsCitingSource("uniprot-p01241").map((claim) => claim.id)).toEqual([
      "gh1-precursor-217",
      "gh1-mature-191",
      "gh1-disulfides",
      "gh1-20kda-isoform",
    ]);
    expect(productsCitingSource("label-serostim").map((product) => product.id)).toEqual(["serostim"]);
  });

  it("associates product claims through the shared label source", () => {
    const serostim = products.find((product) => product.id === "serostim");
    expect(serostim).toBeDefined();
    expect(claimsForProduct(serostim!).map((claim) => claim.id)).toEqual(["serostim-indication"]);
  });

  it("returns the molecule claims", () => {
    expect(moleculeClaims().map((claim) => claim.id)).toEqual([
      "gh1-precursor-217",
      "gh1-mature-191",
      "gh1-disulfides",
      "gh1-20kda-isoform",
      "axis-ghrh",
      "axis-somatostatin",
      "axis-gh-pulses",
      "axis-igf1-production",
      "axis-igf1-feedback",
      "ghr-complex",
      "ghr-pair",
      "ghr-jak2",
      "ghr-stat5",
      "axis-liver",
      "axis-local",
      "axis-lipolysis",
      "axis-igfbps",
      "axis-ternary",
      "igfbp-domains",
      "igfbp1-profile",
      "igfbp1-rna",
      "igfbp1-role",
      "igfbp2-profile",
      "igfbp2-rna",
      "igfbp2-role",
      "igfbp3-profile",
      "igfbp3-rna",
      "igfbp3-role",
      "igfbp4-profile",
      "igfbp4-rna",
      "igfbp4-role",
      "igfbp5-profile",
      "igfbp5-rna",
      "igfbp5-role",
      "igfbp6-profile",
      "igfbp6-rna",
      "igfbp6-role",
      "igf1-chain",
      "igf2-chain",
      "igf-gh-control",
      "igf-shared-receptor",
      "igf-insulin-receptor",
      "igf-clearance",
      "igf1-development",
      "igf2-development",
      "structure-1hgu",
      "structure-1a22",
      "structure-2gf1",
      "ghr-topology",
      "ghbp-shedding",
      "ghbp-bound",
      "ghbp-availability",
      "pulse-sleep",
      "pulse-sampling",
    ]);
  });

  it("filters claims by topic and tier", () => {
    const filtered = filterClaims(claims, { topic: "regulation", tier: "reference" });
    expect(filtered.every((claim) => claim.topic === "regulation" && claim.tier === "reference")).toBe(
      true,
    );
    expect(filterClaims(claims, { topic: "assays" }).length).toBeGreaterThan(0);
    expect(filterClaims(claims, { topic: "trials" }).length).toBeGreaterThan(0);
    expect(trials).toHaveLength(100);
    expect(new Set(trials.map(t=>t.id)).size).toBe(100);
    for (const trial of trials) expect(claimsForTrial(trial.id).length).toBeGreaterThan(0);
    expect(claimsForTrial("nct-02092077").length).toBeGreaterThan(0);
    expect(filterClaims(claims, { tier: "third_party" }).length).toBeGreaterThan(0);
    const preclinical = filterClaims(claims, { tier: "preclinical" });
    expect(preclinical.map(c => c.id)).toContain("somatrem-purification");
    expect(preclinical.every(c => c.tier === "preclinical")).toBe(true);
    expect(filterClaims(filtered, { tier: "preclinical" })).toEqual([]);
  });

  it("filters claims by more than one topic or tier", () => {
    const filtered = filterClaims(claims, {
      topic: ["molecule", "assays"],
      tier: ["reference", "clinical"],
    });
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((claim) => ["molecule", "assays"].includes(claim.topic))).toBe(true);
    expect(filtered.every((claim) => ["reference", "clinical"].includes(claim.tier))).toBe(true);
    expect(parseTopicList(["molecule,assays", "nope"])).toEqual(["molecule", "assays"]);
    expect(parseTierList(["clinical", "reference"])).toEqual(["clinical", "reference"]);
  });

  it("marks Nutropin AQ discontinued and includes pituitary historical records", () => {
    expect(products.find((product) => product.id === "nutropin-aq")?.status).toBe("discontinued");
    expect(products.filter((product) => product.class === "pituitary").map((product) => product.id)).toEqual(
      ["asellacrin", "crescormon", "nhpp-pituitary-hgh"],
    );
    expect(products.find((product) => product.id === "asellacrin")?.label_year).toBeNull();
    expect(products.find((product) => product.id === "asellacrin")?.approval_date).toBe("pre-1982");
    expect(products.find((product) => product.id === "protropin")?.approval_date).toBe("1985-10-17");
  });

  it("sorts products by status, then brand", () => {
    const sorted = productsByStatus();
    expect(sorted[0]?.status).toBe("listed");
    expect(sorted.at(-1)?.status).toBe("withdrawn");
  });

  it("orders regulatory events by date and restates each claim once", () => {
    const keys = regulatoryEvents.map((event) => event.date.replace("pre-1982", "1981"));
    expect(keys).toEqual([...keys].sort());
    const ids = regulatoryEvents.map((event) => event.claim.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uses only event dates stated by the linked claim", () => {
    for (const { claim, date } of regulatoryEvents) {
      const text = `${claim.statement} ${claim.limits ?? ""}`;
      const [year, month, day] = date.split("-");
      const label = formatEventDate(date);
      const forms = date === "pre-1982" ? [date]
        : day ? [label, `${Number(day)} ${label.split(" ")[0]} ${year}`]
        : month ? [label] : [year];
      expect(forms.some((form) => text.includes(form)), `${claim.id}: ${date}`).toBe(true);
    }
  });

  it("records both Norditropin applications and the conflicting Humatrope dates", () => {
    const events = regulatoryEvents.filter((event) => event.product?.id === "norditropin");
    expect(events.map((event) => [event.date, event.kind])).toEqual([
      ["1995-05-08", "approval"], ["2000-06-20", "approval"], ["2009-06-18", "withdrawal"],
    ]);
    expect(products.find((product) => product.id === "norditropin")?.status).toBe("listed");
    expect(claims.find((claim) => claim.id === "humatrope-approval-1987")?.limits)
      .toMatch(/conflict.*March 8, 1987.*October 16, 1986/);
    expect(productsWithoutEvents).toEqual([]);
  });

  it("includes every recorded approval and withdrawal, and lists products without events", () => {
    for (const product of products) {
      const events = regulatoryEvents.filter((event) => event.product?.id === product.id);
      if (product.approval_date) {
        expect(events.some((e) => e.kind === "approval" && e.date === product.approval_date), product.id).toBe(true);
      }
      if (product.status === "withdrawn") {
        expect(events.some((e) => e.kind === "withdrawal"), product.id).toBe(true);
      }
      expect(productsWithoutEvents.includes(product), product.id).toBe(events.length === 0);
    }
  });
});

describe("freshness", () => {
  it("derives lastmod from the newest accessed date among a record's sources", () => {
    expect(newestAccessed(["uniprot-p01241"])).toBe("2026-12-24");
    expect(newestSourceAccessed()).toBe(sources.map(s => s.accessed).sort().at(-1));
    expect(lastmodForSources(["uniprot-p01241", "protropin-review-1985"])).toBe("2026-12-28");
    expect(lastmodForSources(["uniprot-p01241"])).toBe("2026-12-24");
    expect(lastmodForSources([], "2026-01-01")).toBe("2026-01-01");
    expect(buildDate(new Date("2026-12-24T22:00:00Z"))).toBe("2026-12-24");
  });

  it("keeps childhood efficacy claims to measured outcomes, with their comparison on record", () => {
    const expected: Record<string, RegExp> = {
      "ghd-children-first-year-velocity": /no control group/i,
      "ghd-children-dose-response": /no untreated group/i,
      "lonapegsomatropin-children-velocity": /no untreated group.*95% CI/i,
      "somatrogon-children-velocity": /no untreated group.*95% CI/i,
      "somapacitan-children-velocity": /no untreated group.*95% CI/i,
      "ighd-treated-adult-height": /not randomized/i,
      "turner-adult-height-untreated-control": /untreated controls.*35 of 78 untreated girls withdrew/i,
      "turner-adult-height-placebo": /Eli Lilly/,
      "iss-adult-height-placebo": /only 33 of 68 children.*95% CI/i,
      "ghd-first-year-response-adult-height": /registry/i,
      "sga-two-year-height": /open-label.*not adult height/i,
      "sga-adult-height-meta": /highly variable/,
      "sga-adult-height-adolescents": /95% CI.*not placebo.*33 of 47 untreated/,
      "somapacitan-sga-velocity": /no untreated group.*95% CI.*Novo Nordisk/,
      "prader-willi-first-year-growth": /open-label.*not adult height/i,
      "prader-willi-adult-height-untreated": /not randomized/i,
      "prader-willi-adult-height-registry": /no untreated group.*12 deaths.*Pfizer/i,
    };
    for (const [id, limits] of Object.entries(expected)) {
      const claim = claims.find((item) => item.id === id);
      expect(claim?.limits, id).toMatch(limits);
      expect(`${claim?.statement} ${claim?.limits}`, id).not.toMatch(/mg\/kg|\bmg\b|\bIU\b/);
      if (id.endsWith("children-velocity")) {
        const trial = trials.find((item) => item.id === claim?.trial_id);
        // A treated count that differs from registry enrollment must be explained.
        expect(`${claim?.statement} ${claim?.limits}`, id).toMatch(
          new RegExp(`of ${trial?.enrollment} children|registry lists ${trial?.enrollment} enrolled`),
        );
      }
    }
  });

  it("keeps childhood safety claims balanced and qualified", () => {
    const bySource = (id: string) => claims.filter((claim) => claim.sources.includes(id));
    for (const id of ["saghe-mortality-2020", "saghe-cancer-2017", "saghe-france-2012"]) {
      const cohort = bySource(id);
      expect(cohort.length, id).toBeGreaterThan(0);
      for (const claim of cohort) expect(claim.limits, claim.id).toMatch(/cannot prove or rule out cause/);
    }
    // Each European analysis reports both raised and unraised risks.
    for (const id of ["saghe-mortality-2020", "saghe-cancer-2017"]) {
      const text = bySource(id).map((claim) => claim.statement);
      expect(text.some((s) => /not significantly raised|were not raised/.test(s)), id).toBe(true);
      expect(text.some((s) => /was raised|were raised|more frequent/.test(s)), id).toBe(true);
    }
    // The full paper reports a trend with treatment length; do not state the opposite.
    const trend = claims.find((claim) => claim.id === "childhood-gh-cancer-duration-trend");
    expect(trend?.statement).toMatch(/more frequent with longer treatment/);
    for (const claim of bySource("saghe-cancer-2017")) {
      expect(claim.limits, claim.id).not.toMatch(/risk was not related to treatment duration/);
    }
    expect(bySource("kigs-full-cohort-2022")[0].limits).toMatch(/Pfizer.*no untreated group/);
    for (const name of ["intracranial-hypertension", "slipped-epiphysis", "scoliosis-progression",
      "glucose-tolerance", "pancreatitis", "prader-willi-deaths"]) {
      const claim = claims.find((item) => item.id === `somatropin-${name}`);
      expect(claim?.tier, name).toBe("reference");
      expect(claim?.limits, name).toMatch(/label gives no rate/);
    }
  });

  it("keeps adult safety claims balanced, qualified and free of dose amounts", () => {
    const observational = ["dutch-registry-mortality-2011", "kims-full-cohort-2022", "hypoccs-diabetes-2011", "hypoccs-fracture-2015"];
    const adult = claims.filter((c) => /^(adult-gh|somatropin-adult-|gh-critical-illness|ghd-replacement-)/.test(c.id)
      || /-adults-trunk-fat$/.test(c.id));
    expect(adult.length).toBeGreaterThan(20);
    for (const claim of adult) {
      expect(`${claim.statement} ${claim.limits}`, claim.id).not.toMatch(/mg\/kg|\bmg\b|\bIU\b/);
      if (claim.sources.some((id) => observational.includes(id))) {
        expect(claim.limits, claim.id).toMatch(/cannot prove or rule out cause/);
      }
    }
    const dutch = claims.filter((c) => c.sources.includes("dutch-registry-mortality-2011")).map((c) => c.statement);
    expect(dutch.some((s) => /higher death rate/.test(s))).toBe(true);
    expect(dutch.some((s) => /not raised/.test(s))).toBe(true);
    const limits = (id: string) => claims.find((c) => c.id === id)?.limits;
    expect(limits("adult-gh-new-cancer")).toMatch(/Pfizer, with no untreated group/);
    expect(limits("ghd-replacement-fracture")).toMatch(/Eli Lilly/);
  });

  it("adds the six adult GH outcome claims with limits", () => {
    const ids = [
      "ghd-replacement-lean-mass",
      "ghd-replacement-qol",
      "ghd-lean-mass-dose-dependent",
      "ghd-replacement-glucose-insulin",
      "ghd-replacement-fluid-retention",
      "gh-effects-nondeficient-smaller",
    ];
    for (const id of ids) {
      const claim = claims.find((item) => item.id === id);
      expect(claim?.topic).toBe("products");
      expect(claim?.tier).toBe("clinical");
      expect(claim?.limits).toBeTruthy();
      expect(claim?.sources.length).toBeGreaterThan(0);
    }
  });
});
