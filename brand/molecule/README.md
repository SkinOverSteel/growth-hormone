# Molecule artwork

Seven images built from the 191-residue mature chain of human growth hormone. Each pairs with one of the brand directions in the parent folder, and `fold-in-letters` is on the [molecule page](https://growth-hormone.com/molecule), in light and dark versions kept in `public/`.

| File | What it shows | Pairs with |
| --- | --- | --- |
| `standing.jpg`, `standing-cutout.png` | The fold as a ribbon, with both disulfide bonds in teal | `a-ring` |
| `sequence-ring.svg` | All 191 letters in a ring. Outer arcs mark the four main helices, and the bars mark the two bonds | `a-ring` |
| `beads.jpg`, `beads-cutout.png` | One bead per residue, light at residue 1 and dark at residue 191 | `b-shared-bar` |
| `forged.jpg`, `forged-cutout.png` | Close view of the ribbon in garnet lacquer, wide format | `c-superscript` |
| `fold-in-letters.svg` | The fold drawn with its own 191 letters, larger where nearer | `c-superscript` |
| `pillars.jpg`, `pillars-cutout.png` | The four main helices as pillars, colored by direction | `d-four-helices` |
| `growth-rings.svg` | One tree ring per residue from the center out, wider where the residue is larger. Dark bands are the four main helices, and marigold rings are the four bonded cysteines | `d-four-helices` |

The `.jpg` files are 1600 by 2000, or 2400 by 1200 for `forged`. The cutouts have a transparent background.

## Sources

- Sequence and bond positions: UniProt [P01241](https://www.uniprot.org/uniprotkb/P01241/entry), residues 27-217 of the precursor.
- Fold: chain A of PDB entry [3HHR](https://www.rcsb.org/structure/3HHR), growth hormone bound to its receptor, at 2.8 angstroms. The receptor is left out.

## Where the art departs from the data

- Residues 148-153 and 191 are not resolved in 3HHR. Their positions are filled in with a smooth curve.
- `pillars` replaces each helix with a straight cylinder and simplifies the loops. Short helices are not shown as pillars.
- `fold-in-letters` moves some letters slightly so they do not overlap.
- The outline of `growth-rings` is decorative.
- Colors and materials carry no scientific meaning beyond what the table states.

## Captions

Keep anti-aging, longevity, bodybuilding, and athletic claims out of captions. The claim `us-unauthorized-uses` records FDA's statement that no such use of human growth hormone is authorized in the United States.
