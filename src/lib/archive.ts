import {getClaim} from './data';

function section(date:string, heading:string, text:string, ...ids:string[]) {
  const records=ids.map(id=>{
    const c=getClaim(id);
    if(!c) throw Error(`Missing historical record: ${id}`);
    return c;
  });
  return {date,heading,text,records};
}
export const features=[
  {
    slug:'1985', era:'1963–1985', title:'The year the supply stopped',
    deck:'Two decisions frame 1985 in the US record: the end of a public distribution program and the approval of Protropin.',
    products:['nhpp-pituitary-hgh','protropin'],
    parts:[
      section('1963','A public supply','The story starts with a distribution program, not a brand. From 1963 to 1985, the National Hormone and Pituitary Program (NHPP) supplied US doctors with pituitary human growth hormone. Commercial products such as Asellacrin also existed. The distinction matters when reading the follow-up data.','nhpp-distribution','asellacrin-commercial-pituitary'),
      section('1985','A halt to distribution','After deaths from Creutzfeldt-Jakob disease (CJD), the US Department of Health and Human Services stopped distributing NHPP hormone. That decision concerned the program. It was not a blanket withdrawal of every US product approval.','nhpp-stopped-1985','asellacrin-withdrawn'),
      section('17 Oct 1985','A different decision','In October, FDA approved Protropin. The approval date tells us when the agency acted. It does not tell us when a particular patient changed treatment.','protropin-approval-1985'),
      section('Follow-up','Who was counted?','HHS identified 36 cases of CJD among nearly 7,700 US recipients of NHPP hormone. None of those 36 people began treatment after 1977. That date refers to the start of treatment, not the onset of disease. NIDDK distinguishes biosynthetic hormone from the pituitary material in this history.','nhpp-cjd-count','nhpp-cjd-after-1977','biosynthetic-no-cjd')
    ]
  },
  {
    slug:'withdrawn-or-discontinued',era:'1993–2019',title:'Where did the old brands go?',
    deck:'A discontinued listing, a withdrawn approval and a new name leave different paper trails. Three records show how to tell them apart.',
    products:['nutropin','nutropin-depot','zomacton','valtropin'],
    parts:[
      section('1993','Nutropin: the listing','FDA’s Purple Book dates Nutropin’s original approval to November 1993. Both presentations are listed as discontinued. The approval date is easy to find. Neither of those entries, on its own, gives us a last day of sale.','nutropin-original-approval','nutropin-discontinued'),
      section('1999–2007','Nutropin Depot: the application','The shared name is a trap. Nutropin Depot had a separate application, NDA 021075. FDA approved it in December 1999 and withdrew approval in December 2007. Assigning that withdrawal date to Nutropin would merge two different records.','nutropin-depot-approval-1999','nutropin-depot-withdrawn','nutropin-original-approval'),
      section('2015','Tev-Tropin: the name','On June 12, FDA approved changing Tev-Tropin to Zomacton and Tjet to ZOMA-Jet. Search by application number 019774 and both sets of names belong to the same regulatory history.','tev-tropin-rename'),
      section('2019','One extra letter','The 2019 withdrawal notice spells the name Valtropine. The approval record says Valtropin. NDA 021905 ties them together. I use the application number to match these documents and leave the reason for withdrawal open unless a source establishes it.','valtropin-approval-2007','valtropin-notice-naming','valtropin-withdrawn')
    ]
  }
];
