export const structures = [
  { id: "3HHR", name: "GH and its receptor", method: "X-ray diffraction · 2.80 Å",
    chains: [["A", "GH"], ["B", "Receptor B"], ["C", "Receptor C"]],
    note: "The two receptor chains show the extracellular domains only. The GH trace skips residues 148–153 and ends at 190.",
    related: "/molecule/signaling", label: "Receptor signaling" },
  { id: "1GZR", name: "IGF-1", method: "X-ray diffraction · 2.00 Å",
    chains: [["B", "IGF-1"]],
    note: "The trace uses author chain B, labeled A in the RCSB sequence view. It contains 61 resolved positions from the 70-residue mature chain.",
    related: "/molecule/igf-1-vs-igf-2", label: "Compare IGF chains" },
  { id: "1IGL", name: "IGF-2", method: "Solution NMR · Model 1 of 20",
    chains: [["A", "IGF-2"]],
    note: "This is one of 20 submitted models. The ensemble represents alternative structures consistent with the measurements.",
    related: "/molecule/igf-1-vs-igf-2", label: "Compare IGF chains" },
] as const;
export type Entry = typeof structures[number]["id"];
export const structureSources = structures.map(s => "rcsb-" + s.id.toLowerCase());

export const igfBonds = {
  "1GZR": [[6, 48], [18, 61], [47, 52]],
  "1IGL": [[9, 47], [21, 60], [46, 51]],
} as const;
