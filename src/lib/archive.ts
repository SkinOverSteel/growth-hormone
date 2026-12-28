import {getClaim,getSource} from './data';
import context from './archive-context.json';

// Testimony, retrospective accounts and economic models stay outside the clinical database.
export function archiveSource(id:string){
  const document=context.documents.find(s=>s.id===id);
  return document ? {...document,contextOnly:true} : {...getSource(id),contextOnly:false};
}

function section(date:string, heading:string, text:string, ...ids:string[]) {
  const records=ids.map(id=>{
    const c=getClaim(id) ?? context.notes.find(n=>n.id===id);
    if(!c) throw Error(`Missing historical record: ${id}`);
    return {...c,contextOnly:!('tier' in c)};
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
  },
  {
    slug:'billion-dollar-height-industry',era:'2003–2019',title:'The Billion-Dollar Height Industry',
    deck:'An $11 billion estimate for treating short stature has a small word attached to it: “potentially.” Follow the money from an FDA label to a family’s share of the bill.',
    products:['humatrope'],
    parts:[
      section('2003','A new reason to prescribe','In July 2003, the FDA approved a new use for Humatrope. Children could qualify for treatment of idiopathic short stature even without a diagnosis of growth hormone deficiency. Read that twice. A medicine associated with replacing a missing hormone now had a place on the label for children without that deficiency.','iss-approval'),
      section('The cutoff','A line on the growth chart','The 2003 label put the height threshold at 2.25 standard deviations or more below the mean. But the sentence continued. Growth rates had to make normal-range adult height unlikely, growth plates had to remain open, and evaluation had to exclude causes better managed another way. Reporting the cutoff alone makes the eligible population sound much simpler to identify than the label suggests.','iss-label-criteria'),
      section('2006','The price of a hypothetical inch','Joyce Lee and colleagues compared five years of treatment with no treatment in a model of ten-year-old prepubertal boys. The model estimated an additional 1.9 inches of final height at an additional cost of $99,959 per child. The researchers reported $52,634 per inch. These were model outputs, not invoices. How much children grew in response to treatment was the biggest source of uncertainty in the analysis.','iss-incremental-cost'),
      section('2009','Where $11 billion came from','In the background to a study of referrals, Leona Cuttler and colleagues described more than 585,000 potentially eligible US children and a potential annual cost above $11 billion. That figure did not come from adding up prescriptions. It describes the scale of a hypothetical budget, not what manufacturers earned. And it cannot be compared directly with Lee’s five-year estimate for one modeled child.','iss-budget-scenario','iss-incremental-cost'),
      section('The referral','Who gets through the door?','Cuttler’s team studied decisions by pediatricians. Height and growth pattern mattered. So did family concern and the physician’s own attitudes, particularly when the growth impairment was less severe. A referral is one step toward seeing a specialist. Counting it as a prescription would skip the very decision the family and clinician still have to make.','iss-referral-survey'),
      section('2017','Who paid to ask the next question?','Adda Grimberg and David Allen described a tension in the safety studies manufacturers were required to support. The same collaborations that monitored children after approval helped researchers explore wider uses. The authors argued that education and promotion could become intertwined. That is a reason to examine which outcomes a study chose, not a reason to discard every result from an industry-supported study.','iss-industry-review'),
      section('2019','The bill that families actually saw','Commercial insurance records tell a different story. From 2001 to 2016, the number of children with GH claims rose from 5.1 to 14.6 per 10,000 beneficiaries. There was no sudden jump around the 2003 approval. Mean total spending per beneficiary receiving GH fell 26% in constant dollars, while mean patient spending rose 163%. The study covered pediatric GH use across diagnoses. Those figures cannot tell us what families paid for idiopathic short stature alone.','iss-commercial-claims','iss-patient-spending'),
      section('The decision','What would count as a benefit?','An inch is easy to put in a spreadsheet. It tells us little about what daily life is like for the child. Grimberg and Allen’s account of Pediatric Endocrine Society guidance emphasizes shared decisions, attention to physical and psychological burdens, and the possibility of no response. The hardest question in the height business is the one its biggest number cannot answer: what would change for this child?','iss-shared-decisions')
    ]
  },
  {
    slug:'hgh-black-market',era:'2000–2026',title:'The HGH Black Market Files',
    deck:'A patient’s testimony, a parcel seizure and a prison sentence all made the HGH record. Only one of those documents describes what a patient saw.',
    products:['serostim','nutropin-aq'],
    parts:[
      section('2000','Something about the refill looked different','In testimony preserved by the US Senate, Rick Roberts recalled noticing changes in his Serostim supply in November and December 2000. He described asking a pharmacist and comparing what he had left. The account captures a peculiar burden: a patient who had already filled a prescription was left trying to establish what he had received. A witness can describe that experience. Identifying the contents of a vial takes different evidence.','roberts-serostim'),
      section('2001','Counterfeit: whose name was on it?','In June 2001 the BMJ reported that counterfeit prescription medicines had reached American pharmacies. The report named Serostim and Nutropin and described a warning from Genentech concerning Nutropin AQ. That is evidence of a historical counterfeit problem. It gives us no denominator for estimating how common counterfeits were, then or now.','counterfeit-report-2001'),
      section('2008','Seizure: what did the government intercept?','On February 1 the US Attorney’s Office in Maryland announced that Bradley Blum had pleaded guilty to conspiracy to distribute human growth hormone. The release also reported more than 25 parcels containing HGH seized. The units matter. A parcel count tells us neither how many patients were affected nor how many products were counterfeit. The plea belongs to the person who entered it.','blum-plea','blum-seizures'),
      section('2010','Diversion: where did the medicine go?','In Florida, a federal judge sentenced former wholesaler Arnesto Segredo to 70 months after convictions involving conspiracy and diversion of Serostim and Nutropin AQ. The same brand names had appeared in the earlier counterfeit reporting. That coincidence does not connect the cases. The prosecution concerned the distribution chain. A conviction for diversion does not, by itself, tell us the contents of a vial were fake.','segredo-diversion','counterfeit-report-2001'),
      section('2012','Unapproved: which version of the drug?','A California company pleaded guilty to charges that included distributing an unapproved drug. Its owner pleaded guilty to a separate licensing offense. The Justice Department described a somatropin product that lacked US approval. Recognizing the ingredient name on another product’s label does not establish approval for the version in this case.','dnp-unapproved'),
      section('2026','Detention: a power, not a body count','FDA Import Alert 66-71 tells field divisions they may detain HGH shipments from firms on its Red List without a physical examination. The alert is an instruction about what officials may do. It is not a list of seizures or a criminal judgment. To document an actual seizure, I would go back to a dated case record like the Maryland announcement.','fda-hgh-detention','blum-seizures'),
      section('Case notes','How to read the next raid headline','I look for the verb before I look at the dollar figure. Officials seized a parcel. A defendant pleaded guilty. A jury or court found someone guilty. A judge imposed a sentence. A headline that swaps one for another can turn an allegation into a verdict or a distribution offense into a counterfeit scare. The files above show why each deserves its own entry.','blum-plea','blum-seizures','segredo-diversion','dnp-unapproved')
    ]
  },
  {
    slug:'recombinant-revolution',era:'1979–2006',title:'The Recombinant Revolution',
    deck:'Genentech had a research paper, a deal with Kabi and a problem: bringing a medicine to market would take years. Then the US pituitary hormone program stopped distribution.',
    products:['nhpp-pituitary-hgh','protropin','nutropin-aq'],
    parts:[
      section('1979','The paper came before the emergency','On October 18, 1979, Nature published a report by David Goeddel and colleagues on recombinant human growth hormone. The publication date matters because the US pituitary hormone program was still distributing hormone. The research that would support a different supply had begun years before the 1985 shutdown.','goeddel-publication','nhpp-distribution'),
      section('The deal','A supplier bet on its own replacement','Genentech’s account places Swedish supplier Kabi on both sides of the transition. Kabi was already supplying human growth hormone when Genentech’s founders persuaded it to back a recombinant alternative. The arrangement reserved US marketing rights for Genentech. For a young company, the prize was the chance to sell a medicine of its own. That is how Genentech remembers the bargain; the retrospective is not the contract.','kabi-us-rights'),
      section('1985','Two clocks started running','The US Department of Health and Human Services stopped distribution through the National Hormone and Pituitary Program after deaths from Creutzfeldt-Jakob disease. In the same year, FDA approved Genentech’s Protropin. These events belong on one timeline, but the earlier paper and the Kabi agreement make it hard to tell the story as a discovery made in response to the emergency.','nhpp-stopped-1985','protropin-approval-1985','goeddel-publication','kabi-us-rights'),
      section('October','The missing day','FDA lists October 17, 1985, as the initial approval date for Protropin. Genentech’s history says the company received approval on October 18. The records differ by a day. I use the regulator’s date in the product timeline and preserve the company’s wording here. Neither source explains the gap.','protropin-approval-1985','protropin-company-date'),
      section('1990','The drawing that went to court','The Federal Circuit had to read an earlier description of the hormone in US Patent 3,853,833. Its Figure 2 showed 190 amino acids. Mature human GH has 191. Protropin had 192. Those three counts refer to three different things: a patent drawing, the natural reference molecule and a marketed product. Calling them all “human growth hormone” did not resolve what the patent actually covered.','protropin-patent','gh1-mature-191'),
      section('The ruling','What Genentech won, and what it didn’t','The court agreed that Genentech had not literally infringed the asserted claims. It also vacated parts of the lower court’s judgment and sent issues back for further proceedings. A headline announcing an outright victory would erase part of the ruling. And this patent dispute decided neither the safety of the product nor whether FDA should have approved it.','protropin-appeal'),
      section('2004–2006','Another pair of dates','Genentech says it stopped producing Protropin in 2004. FDA withdrew approval effective June 16, 2006. This time the dates are easy to reconcile. A company stopped making a medicine; a regulator later ended its approval. The distinction also explains why the last date on a regulatory timeline need not be the last day a factory made a product.','protropin-production-end','protropin-withdrawn')
    ]
  }
];
