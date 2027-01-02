import { claims, uniqueSources } from "./data";

export const assayClaims = claims.filter(c=>c.topic==="assays");
// Keep the original citation order even when a reader changes the view.
export const assaySources = uniqueSources(assayClaims.flatMap(c=>c.sources));
const records = new Map(assayClaims.map(c=>[c.id,c]));

function group(title:string, ...ids:string[]) {
  return { title, claims:ids.map(id=>{
    const record = records.get(id);
    if (!record) throw Error("Missing assay claim "+id);
    return record;
  }) };
}

export const assayTopics = [
  {
    id:"biology", label:"Biology", question:"What changes before the blood draw?",
    gh:[group("Pulses over time","gh-pulsatile","gh-pulsatile-finkelstein-1972")],
    igf1:[group("Age and development","igf1-age-puberty-bmi","igf1-age-puberty-juul-1994")],
  },
  {
    id:"methods", label:"Methods", question:"What does the assay detect?",
    gh:[
      group("Molecular forms and antibodies","gh-circulating-forms","gh-antibody-specificity","gh-antibody-specificity-celniker-1989"),
      group("GH binding protein","gh-ghbp-interference"),
    ],
    igf1:[
      group("Binding protein interference","igf1-igfbp-interference","igf1-igfbp-falsely-low"),
      group("Separating IGF-1 from its carriers","igf1-igfbp-dissociation","igf1-igfbp-falsely-low-daughaday-1980"),
    ],
  },
  {
    id:"interpretation", label:"Interpretation", question:"What limits a comparison?",
    gh:[
      group("A single sample","gh-single-measure-adult"),
      group("Stimulation tests","gh-stimulation-macimorelin"),
      group("Results over time","gh-interassay-variability","gh-same-assay-serial","gh-report-mass-units"),
    ],
    igf1:[group("Reference intervals in the 2011 consensus","igf1-sex-specific-6-18")],
  },
  {
    id:"standards", label:"Calibration", question:"Which reference material was used?",
    gh:[
      group("98/574 · Somatropin","gh-is-98-574-use","gh-is-98-574-established","gh-is-98-574-mass","gh-is-98-574-iu","gh-is-98-574-monomer","gh-is-98-574-mass-units"),
      group("80/505 · Pituitary GH","gh-is-80-505-unitage","gh-is-80-505-isoforms"),
      group("88/624 · Historical analysis","somatropin-88-624-trisulfide-hplc"),
    ],
    igf1:[group("19/166 · Recombinant IGF-1","igf1-is-19-166-use","igf1-is-19-166-replaces","igf1-is-19-166-content")],
  },
];
