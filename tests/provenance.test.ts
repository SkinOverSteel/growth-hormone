import { expect, it } from "vitest";
import { exportTrace, provenance, reviewDate } from "../src/lib/provenance";
import { coordinates } from "../src/lib/structureView";
import { getStaticPaths, GET } from "../src/pages/molecule/data/[file]";

it("publishes exactly one CSV and JSON for each structure", async () => {
  const paths = getStaticPaths();
  expect(paths).toHaveLength(12);
  expect(new Set(paths.map(p => p.params.file)).size).toBe(12);
  for (const path of paths) {
    const {id,format} = path.props;
    const response = await GET(path as unknown as Parameters<typeof GET>[0]);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain(format);
    expect(await response.text()).toBe(exportTrace(id,format));
    expect(provenance.find(e => e.id === id)?.downloads.map(d => d.url))
      .toContain("/molecule/data/" + path.params.file);
  }
});

it("preserves author numbering and the original XYZ frame in both files", () => {
  for (const entry of provenance) {
    const data = JSON.parse(exportTrace(entry.id,"json"));
    const [header,...lines] = exportTrace(entry.id,"csv").trim().split("\r\n");
    expect(data.entry).toEqual(entry);
    expect(header).toBe("pdb,model,author_chain,author_position,residue,atom,x_angstrom,y_angstrom,z_angstrom");
    expect(lines.length).toBe(entry.chains.reduce((n,c) => n+c.count,0));
    expect(data.rows).toHaveLength(coordinates[entry.id].length);
    coordinates[entry.id].forEach(([chain,position,x,y,z],i) => {
      const row = data.rows[i];
      expect([row.author_chain,row.author_position,row.x_angstrom,row.y_angstrom,row.z_angstrom])
        .toEqual([chain,position,x,y,z]);
      expect(lines[i]).toBe([entry.id,1,chain,position,row.residue,"CA",x,y,z].join(","));
    });
  }
  expect(() => exportTrace("1IGL","xml")).toThrow();
});

it("separates ensemble size, X-ray resolution and independent review dates", () => {
  expect(provenance.map(p => p.resolutionAngstrom)).toEqual([2.8,2,null,2.5,2.6,null]);
  expect(provenance.map(p => p.submittedModels)).toEqual([1,1,20,1,1,1]);
  expect(reviewDate("2024-02-29")).toBe("2025-02-28");
  for (const p of provenance) {
    expect(p.released <= p.revised && p.revised <= p.reviewed).toBe(true);
    expect(p.reviewDue).toBe(reviewDate(p.reviewed));
    expect(p.source.endsWith(p.id)).toBe(true);
  }
});
