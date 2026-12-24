import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  claims,
  claimsCitingSource,
  claimsForProduct,
  filterClaims,
  moleculeClaims,
  products,
  productsByStatus,
  productsCitingSource,
  sources,
} from "../src/lib/data";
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
} from "../src/types/data";

const validator = readFileSync(new URL("../scripts/validate.mjs", import.meta.url), "utf8");

describe("validator alignment", () => {
  it("uses the same tier, topic, class, and status lists as the validator", () => {
    const list = (name: string) => {
      const match = validator.match(new RegExp(`const ${name} = (\\[[^\\]]+\\])`));
      expect(match?.[1]).toBeDefined();
      return JSON.parse(match![1].replaceAll("'", '"')) as string[];
    };
    expect(list("TIERS")).toEqual([...TIERS]);
    expect(list("TOPICS")).toEqual([...TOPICS]);
    expect(list("CLASSES")).toEqual([...CLASSES]);
    expect(list("STATUSES")).toEqual([...STATUSES]);
  });

  it("lists the same record fields the validator requires", () => {
    for (const field of SOURCE_FIELDS) expect(validator).toContain(field);
    for (const field of PRODUCT_FIELDS) expect(validator).toContain(field);
    for (const field of PRODUCT_OPTIONAL_FIELDS) expect(validator).toContain(field);
    for (const field of CLAIM_FIELDS) expect(validator).toContain(field);
    for (const field of CLAIM_OPTIONAL_FIELDS) expect(validator).toContain(field);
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
    ]);
  });

  it("filters claims by topic and tier", () => {
    const filtered = filterClaims(claims, { topic: "regulation", tier: "reference" });
    expect(filtered.every((claim) => claim.topic === "regulation" && claim.tier === "reference")).toBe(
      true,
    );
    expect(filterClaims(claims, { topic: "assays" }).length).toBeGreaterThan(0);
    expect(filterClaims(claims, { topic: "trials" }).length).toBeGreaterThan(0);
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
});
