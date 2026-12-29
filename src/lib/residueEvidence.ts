import records from "./residueRecords.json";
import { mature, partnerOf, residueLocation } from "./fold";
import { igfBonds, type Entry } from "./structureRecords";

const source: Record<Entry, { names: Record<string,string>, contacts: Record<string,string[]> }> = records;
// 3HHR SSBOND records 3–8 use author numbering for the receptor domains.
const receptorBonds = [[38,48],[83,94],[108,122]];
const missingIGF1: Record<number,string> = {
  1:"GLY", 2:"PRO", 36:"ARG", 37:"ARG", 38:"ALA", 67:"ALA", 68:"LYS", 69:"SER", 70:"ALA",
};
const codes = "ALA CYS ASP GLU PHE GLY HIS ILE LYS LEU MET ASN PRO GLN ARG SER THR VAL TRP TYR".split(" ");

export function residueInfo(id: Entry, key: string) {
  if (!/^[ABC][1-9]\d{0,2}$/.test(key)) return;
  const chain = key[0], number = Number(key.slice(1));
  const gh = id === "3HHR" && chain === "A";
  const receptor = id === "3HHR" && !gh;
  const { names, contacts } = source[id];
  const fallback = gh ? codes["ACDEFGHIKLMNPQRSTVWY".indexOf(mature[number-1])]
    : id === "1GZR" && chain === "B" ? missingIGF1[number] : undefined;
  const name = names[key] ?? fallback;
  if (!name) return;
  const pairs = id === "3HHR" ? receptorBonds : igfBonds[id];
  const bond = pairs.find(([a,b]) => a === number || b === number);
  const partner = gh ? partnerOf(number) : bond?.find(n => n !== number);
  return {
    key, chain, number, name, gh, receptor, resolved: Boolean(names[key]),
    location: gh ? residueLocation(number) : undefined,
    partner: partner ? chain + partner : undefined,
    contacts: contacts[key] ?? [],
  };
}

export function positions(id: Entry, chain: string) {
  return Array.from({length: 236}, (_,i) => residueInfo(id,chain+(i+1))).filter(r => r !== undefined);
}

export interface Point { chain: string; number: number; x: number; y: number; z: number }

export function pick(points: Point[], x: number, y: number, radius: number) {
  let best: Point | undefined;
  let distance = radius;
  for (const p of points) {
    const d = Math.hypot(p.x-x,p.y-y);
    if (d < distance || (d === distance && best && p.z > best.z)) {
      distance = d;
      best = p;
    }
  }
  return best && best.chain + best.number;
}
