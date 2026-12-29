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
  { id: "1HGU", name: "GH without receptor", method: "X-ray diffraction · 2.50 Å",
    chains: [["A", "GH"]],
    note: "This receptor-free GH crystal has 12 deposited residue names that conflict with the UniProt reference. The inspector shows both names at those positions.",
    related: "/molecule/compare?left=1HGU&right=3HHR", label: "Compare with receptor-bound GH" },
  { id: "1A22", name: "G120R GH and one receptor", method: "X-ray diffraction · 2.60 Å",
    chains: [["A", "G120R GH"], ["B", "Receptor B"]],
    note: "This engineered GH variant has arginine at position 120. Both the hormone sequence and receptor count differ from 3HHR.",
    related: "/molecule/compare?left=1A22&right=3HHR", label: "Compare receptor complexes" },
  { id: "2GF1", name: "IGF-1 in solution", method: "Solution NMR · One model",
    chains: [["A", "IGF-1"]],
    note: "This entry contains a single submitted NMR model. Compare it with the crystal structure of IGF-1 in 1GZR.",
    related: "/molecule/compare?left=1GZR&right=2GF1", label: "Compare IGF-1 experiments" },
] as const;
export type Entry = typeof structures[number]["id"];
export const structureSources = structures.map(s => "rcsb-" + s.id.toLowerCase());

const igf1Bonds = [[6, 48], [18, 61], [47, 52]] as const;
export const igfBonds = {
  "1GZR": igf1Bonds,
  "2GF1": igf1Bonds,
  "1IGL": [[9, 47], [21, 60], [46, 51]],
} as const;

export function isIgf(id: Entry): id is keyof typeof igfBonds {
  return id in igfBonds;
}

export function hasReceptor(id: Entry) {
  return id === "3HHR" || id === "1A22";
}

export function referenceRange(id: Entry,chain: string): [number,number] {
  if (hasReceptor(id) && chain === "B" && id === "1A22") return [201,438];
  if (id === "3HHR" && chain !== "A") return [32,236];
  return [1,isIgf(id) ? (id === "1IGL" ? 67 : 70) : 191];
}
