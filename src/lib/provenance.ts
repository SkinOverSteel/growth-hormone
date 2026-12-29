import { getSource } from "./data";
import { structures, type Entry } from "./structureRecords";
import { coverage } from "./compareStructures";
import { coordinates } from "./structureView";
import { residueInfo } from "./residueEvidence";

// RCSB entry history and primary citations reviewed 2026-12-29.
// Keep archive revisions independent of the date of the local file comparison.
const archive = {
  "1HGU": { released:"1995-12-07", revision:"1.5", revised:"2024-11-20", article:"https://www.eurekaselect.com/article/123917", resolution:2.50, models:1 },
  "1A22": { released:"1998-04-29", revision:"1.6", revised:"2024-10-23", pmid:"9571026", resolution:2.60, models:1 },
  "2GF1": { released:"1993-04-15", revision:"1.4", revised:"2024-10-16", pmid:"2036417", resolution:null, models:1 },
  "3HHR": { released:"1994-04-30", revision:"1.4", revised:"2024-10-30", pmid:"1549776", resolution:2.80, models:1 },
  "1GZR": { released:"2002-07-25", revision:"2.2", revised:"2024-11-06", pmid:"12135360", resolution:2.00, models:1 },
  "1IGL": { released:"1995-02-14", revision:"1.4", revised:"2024-10-30", pmid:"7739048", resolution:null, models:20 },
};

export function reviewDate(accessed: string) {
  const date = new Date(accessed + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 365);
  return date.toISOString().slice(0,10);
}

export const provenance = structures.map(s => {
  const source = getSource("rcsb-" + s.id.toLowerCase());
  const entry = archive[s.id];
  return {
    id: s.id, name:s.name, method:s.method, resolutionAngstrom:entry.resolution,
    submittedModels:entry.models, displayedModel:1, note:s.note,
    source:source.url, article:"article" in entry ? entry.article : "https://pubmed.ncbi.nlm.nih.gov/" + entry.pmid + "/",
    pdbFile:"https://files.rcsb.org/download/" + s.id + ".pdb",
    released:entry.released, revision:entry.revision, revised:entry.revised,
    reviewed:source.accessed, reviewDue:reviewDate(source.accessed),
    verified:"2026-12-29",
    chains:s.chains.map(([chain,label]) => ({
      chain, label, ...coverage(s.id,chain),
      reference:chain === "B" && s.id === "1A22" ? "Receptor 201–438" :
        s.id === "3HHR" && chain !== "A" ? "Receptor 32–236" : "Mature hormone",
    })),
    downloads: ["csv","json"].map(format => ({
      format, url: "/molecule/data/" + s.id + "." + format,
    })),
  };
});

export function traceRows(id: Entry) {
  return coordinates[id].map(([chain,position,x,y,z]) => {
    const residue = residueInfo(id,chain+position);
    if (!residue?.resolved) throw Error(`Missing annotation for ${id} ${chain}${position}`);
    return { pdb:id, model:1, author_chain:chain, author_position:position,
      residue:residue.name, atom:"CA", x_angstrom:x, y_angstrom:y, z_angstrom:z };
  });
}

export function exportTrace(id: Entry, format: string) {
  const rows = traceRows(id);
  if (format === "csv") {
    const header = Object.keys(rows[0]).join(",");
    return [header,...rows.map(row => Object.values(row).join(","))].join("\r\n")+"\r\n";
  }
  if (format !== "json") throw Error("Unsupported trace format");
  return JSON.stringify({
    schemaVersion:1,
    entry:provenance.find(p => p.id === id),
    coordinateFrame:"Original PDB coordinates in angstroms, author numbering, alpha carbons only",
    rows,
  }, null, 2)+"\n";
}
