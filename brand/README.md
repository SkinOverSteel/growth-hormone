# Brand directions

Four identities drawn for growth-hormone.com. The site uses [`c-superscript`](c-superscript/). The other three are kept as alternatives.

| Folder | Idea | Typeface |
| --- | --- | --- |
| [`a-ring`](a-ring/) | The 191-residue chain bent into a ring, with the 53-165 disulfide bond placed to scale as the bar of a G | Inter 500 |
| [`b-shared-bar`](b-shared-bar/) | A GH monogram joined by the hyphen in the name | Archivo 680, width 108 |
| [`c-superscript`](c-superscript/) | The name with its own citation. The mark sets the h in the footnote position | Newsreader 500 and 600 |
| [`d-four-helices`](d-four-helices/) | The four-helix fold seen end-on, solid for one direction and open for the other | Schibsted Grotesk 600 |

The residue positions in `a-ring` come from the claims `gh1-mature-191` and `gh1-disulfides`. The four-helix fold behind `d-four-helices` is not yet a claim in `data/claims.json`; add a sourced one before describing it on the site.

## Files in each folder

| File | Use |
| --- | --- |
| `logo.svg`, `logo-reversed.svg` | Primary logo, for light and dark grounds. `.png` copies are 1600 px wide and transparent |
| `wordmark.svg`, `wordmark-reversed.svg` | The name on one line, for tight spaces such as the site header |
| `mark.svg`, `mark-reversed.svg`, `mark-mono.svg` | Symbol alone, in color, reversed, and in black |
| `favicon.svg`, `favicon.ico` | Browser tab. The `.ico` holds 16, 32, and 48 px |
| `apple-touch-icon.png`, `icon-512.png` | Home screen icon and profile picture |
| `og.png` | Share card, 1200 by 630 |
| `colors.css` | Light and dark colors, using the variable names in `src/styles/global.css` where they overlap |

In `c-superscript` the logo and the wordmark are the same drawing.

Lettering is converted to outlines, so no font is needed to display the files. All four typefaces are under the SIL Open Font License.

Artwork of the molecule itself is in [`molecule`](molecule/).

## Switch to another direction

1. Copy `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, and `og.png` into `public/`.
2. Copy the values from `colors.css` into the light and dark blocks of `src/styles/global.css`, including the `prefers-color-scheme` block.
3. Replace the site name in `src/layouts/BaseLayout.astro`, which is set as live text in Newsreader, and set `--font-display` in `src/styles/global.css`.
