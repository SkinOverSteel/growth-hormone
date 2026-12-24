import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const privacy = readFileSync(new URL("../src/pages/privacy.astro", import.meta.url), "utf8");

describe("/privacy prose", () => {
  it("contains paragraph and list markup", () => {
    expect(privacy).toMatchSnapshot();
    expect(privacy).toContain("<p>");
    expect(privacy).toContain("<ul>");
  });
});
