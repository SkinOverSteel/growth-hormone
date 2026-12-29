import { it } from "vitest";
import { refreshStructures } from "../scripts/structures.mjs";

it("checks all three local structural datasets against the current RCSB files", async () => {
  await refreshStructures(true);
}, 55000);
