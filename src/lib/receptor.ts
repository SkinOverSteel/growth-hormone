// UniProt P10912 canonical human GHR, one-based precursor coordinates.
export const sequence =
  "MDLWQLLLTLALAGSSDAFSGSEATAAILSRAPWSLQSVNPGLKTNSSKEPKFTKCRSPE" +
  "RETFSCHWTDEVHHGTKNLGPIQLFYTRRNTQEWTQEWKECPDYVSAGENSCYFNSSFTS" +
  "IWIPYCIKLTSNGGTVDEKCFSVDEIVQPDPPIALNWTLLNVSLTGIHADIQVRWEAPRN" +
  "ADIQKGWMVLEYELQYKEVNETKWKMMDPILTTSVPVYSLKVDKEYEVRVRSKQRNSGNY" +
  "GEFSEVLYVTLPQMSQFTCEEDFYFPWLLIIIFGIFGLTVMLFVFLFSKQQRIKMLILPP" +
  "VPVPKIKGIDPDLLKEGKLEEVNTILAIHDSYKPEFHSDDSWVEFIELDIDEPDEKTEES" +
  "DTDRLLSSDHEKSHSNLGVKDGDSGRTSCCEPDILETDFNANDIHEGTSEVAQPQRLKGE" +
  "ADLLCLDQKNQNNSPYHDACPATQQPSVIQAEKNKPQPLPTEGAESTHQAAHIQLSNPSS" +
  "LSNIDFYAQVSDITPAGSVVLSPGQKNKAGMSQCDMHPEMVSLCQENFLMDNAYFCEADA" +
  "KKCIPVAPHIKVESHIQPSLNQEDIYITTESLTTAAGRPGTGEHVPGSEMPVPDYTSIHI" +
  "VQSPQGLILNATALPLPDKEFLSSCGYVSTDQLNKIMP";

export const regions = [
  {start:1,end:18,label:"Signal peptide",note:"This segment is removed during processing. The mature chain begins at precursor position 19."},
  {start:19,end:264,label:"Extracellular region",note:"GH binds here. UniProt places a fibronectin type III domain within this region."},
  {start:265,end:288,label:"Membrane helix",note:"One helix crosses the cell membrane, linking the hormone-binding region to the cytoplasmic tail."},
  {start:289,end:638,label:"Cytoplasmic tail",note:"This region associates with JAK2, the enzyme that phosphorylates the receptor and STAT5."},
];
export const features = [
  {start:151,end:254,label:"Fibronectin type III domain"},
  {start:294,end:379,label:"JAK2 binding region"},
  {start:297,end:305,label:"Box 1 motif"},
];

export function locate(position:number, mature=false) {
  const n = position + (mature ? 18 : 0);
  if (!Number.isInteger(position) || position<1 || n>sequence.length) return;
  const includes = ({start,end}:{start:number,end:number})=>start<=n && n<=end;
  return {
    precursor:n, mature:n>18 ? n-18 : null, letter:sequence[n-1],
    region:regions.find(includes)!.label,
    features:features.filter(includes).map(f=>f.label),
  };
}
