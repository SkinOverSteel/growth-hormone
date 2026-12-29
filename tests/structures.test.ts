import { it, expect } from "vitest";
import { download } from "../scripts/structures.mjs";

it("checks the first deposited 1IGL model for the initial coordinate import", async () => {
  const rows = await download("1IGL");
  expect(rows).toHaveLength(67);
  for (const row of rows) console.log("IGL_ROW " + JSON.stringify(row));
}, 20000);
