import { extract } from "./structures.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { deepStrictEqual } from "node:assert/strict";

export async function ensemble() {
  const response = await fetch("https://files.rcsb.org/download/1IGL.pdb", {signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw Error("1IGL HTTP " + response.status);
  const blocks = (await response.text()).split(/^MODEL +/m).slice(1);
  if (blocks.length !== 20) throw Error("Expected 20 models");
  return blocks.map((block, i) => {
    const rows = extract("1IGL",block);
    if (parseInt(block) !== i+1 || rows.length !== 67 ||
        rows.some((r,j) => r[0] !== "A" || r[1] !== j+1)) throw Error("Check 1IGL model " + (i+1));
    return rows.map(row => row.slice(2,5));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const models = await ensemble();
  const file = "src/lib/ensemble.json";
  if (process.argv[2] === "--check") deepStrictEqual(models,JSON.parse(await readFile(file,"utf8")));
  else if (process.argv.length === 2) await writeFile(file,JSON.stringify(models)+"\n");
  else throw Error("Use --check or no arguments");
}
