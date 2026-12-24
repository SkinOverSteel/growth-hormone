import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  claims,
  claimsCitingSource,
  claimsForProduct,
  filterClaims,
  moleculeClaims,
  products,
  productsCitingSource,
  sources,
} from "../src/lib/data";
import {
  CLAIM_FIELDS,
  CLASSES,
  PRODUCT_FIELDS,
  SOURCE_FIELDS,
  TIERS,
  TOPICS,
} from "../src/types/data";

const validator = readFileSync(new URL("../scripts/validate.mjs", import.meta.url), "utf8");

describe("validator alignment", () => {
  it("uses the same tier, topic, and class lists as the validator", () => {
    const list = (name: string) => {
      const match = validator.match(new RegExp(`const ${name} = (\\[[^\\]]+\\])`));
      expect(match?.[1]).toBeDefined();
      return JSON.parse(match![1].replaceAll("'", '"')) as string[];
    };
    expect(list("TIERS")).toEqual([...TIERS]);
    expect(list("TOPICS")).toEqual([...TOPICS]);
    expect(list("CLASSES")).toEqual([...CLASSES]);
  });

  it("lists the same record fields the validator requires", () => {
    for (const field of SOURCE_FIELDS) expect(validator).toContain(field);
    for (const field of PRODUCT_FIELDS) expect(validator).toContain(field);
    for (const field of CLAIM_FIELDS) expect(validator).toContain(field);
  });
});

describe("records", () => {
  it("keeps source, product, and claim keys identical to the typed field lists", () => {
    for (const source of sources) expect(Object.keys(source).sort()).toEqual([...SOURCE_FIELDS].sort());
    for (const product of products) expect(Object.keys(product).sort()).toEqual([...PRODUCT_FIELDS].sort());
    for (const claim of claims) expect(Object.keys(claim).sort()).toEqual([...CLAIM_FIELDS].sort());
  });
});

describe("joins", () => {
  it("finds claims and products that cite a source", () => {
    expect(claimsCitingSource("uniprot-p01241").map((claim) => claim.id)).toEqual([
      "gh1-precursor-length",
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

  it("returns the three molecule claims", () => {
    expect(moleculeClaims()).toHaveLength(3);
  });

  it("filters claims by topic and tier", () => {
    const filtered = filterClaims(claims, { topic: "regulation", tier: "reference" });
    expect(filtered.every((claim) => claim.topic === "regulation" && claim.tier === "reference")).toBe(
      true,
    );
    expect(filterClaims(claims, { topic: "assays" })).toEqual([]);
  });
});
