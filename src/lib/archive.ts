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
  },
  {
    slug:'hgh-anti-aging', era:'1990–2007', title:'The Great HGH Anti-Aging Experiment',
    deck:'Twelve men received growth hormone. Their lean body mass went up 8.8%. How did a measurement in Daniel Rudman’s study become a promise to turn back the clock?',
    products:[],
    parts:[
      section('1990','The nine men who received nothing','The most important number in the July 1990 paper might be nine. That’s how many men in Daniel Rudman’s comparison group received no treatment. The other twelve received injected human growth hormone. The investigators had selected 21 healthy men aged 61 to 81 with low levels of IGF-I, followed them for six months, then observed them through a six-month treatment period. The comparison was with no treatment, not a placebo injection.','rudman-population'),
      section('The result','What actually changed by 8.8%','The treated men gained 8.8% in lean body mass and lost 14.4% in adipose tissue mass. Those percentages describe changes within the treated group. Read the nouns closely: lean body mass is what the researchers reported. Substituting “strength” changes the outcome. Substituting “years younger” changes the question entirely. Neither percentage tells us how much longer anyone lived.','rudman-composition'),
      section('1996','Put a grip test next to the scale','Mary Anne Papadakis and colleagues took the next step. In a randomized, double-blind study, 52 healthy men older than 69 received GH or placebo. The men started with low IGF-I but good physical function. After six months, lean mass rose 4.3% in the GH group and fell 0.1% in the placebo group. Yet the researchers found no meaningful advantage in grip strength, knee strength or endurance. The body composition finding survived a tougher comparison. The promise of better function did not.','papadakis-function'),
      section('2005','The sales pitch changed the product, too','In June 2005 the Federal Trade Commission announced a settlement over advertising for two supplements and two sprays. According to the complaint, the ads promised benefits attributed to studies of prescription HGH injections. Even a perfectly accurate description of an injection study cannot establish that a spray works. The FTC record documents allegations and a settlement. It is not a clinical test of any of the products.','ftc-advertising'),
      section('2007','Thirty-one papers, eighteen populations','When Hau Liu and colleagues reviewed randomized trials in healthy older adults, 31 articles described only 18 distinct study populations. Counting papers as independent experiments would have overstated the evidence. Compared with controls, GH recipients gained an average of 2.1 kg of lean mass and lost 2.1 kg of fat. Their overall weight did not change significantly. Most studies were small.','liu-aging-composition'),
      section('The trade-off','What the headline leaves out','The review also found higher rates of swelling, joint pain, carpal tunnel syndrome and enlargement of breast tissue. The authors concluded that the evidence did not support recommending GH for anti-aging. That conclusion concerns healthy older people. It does not settle the separate question of replacement therapy for a diagnosed deficiency.','liu-aging-harms'),
      section('Reading the record','Three checks for the next headline','I go back to the paper and underline three things: who took part, what they received and what the researchers measured. In the original study that gives us selected older men, injected GH and changes in body composition. A claim about anyone with a birthday, a bottle of spray and years of life regained would need evidence for all three substitutions.','rudman-population','rudman-composition','ftc-advertising')
    ]
  }
];
