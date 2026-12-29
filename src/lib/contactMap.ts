import { residueInfo } from "./residueEvidence";

export const interfaces = [
  { id:"3HHR", chain:"B" },
  { id:"3HHR", chain:"C" },
  { id:"1A22", chain:"B" },
] as const;

// Compare by hormone position only. Preserve each receptor's author numbering.
export const rows = Array.from({length:191}, (_,i) => {
  const n = i+1;
  const cells = interfaces.map(({id,chain}) => {
    const hormone = residueInfo(id,"A"+n)!;
    const partners = hormone.contacts
      .filter(key => key.startsWith(chain))
      .map(key => residueInfo(id,key)!)
      .sort((a,b) => a.number-b.number);
    return { id, chain, name:hormone.name, partners, resolved:hormone.resolved };
  });
  const [b,c,variant] = cells;
  return {
    n, cells,
    contact: cells.some(cell=>cell.partners.length>0),
    shared: b.partners.length>0 && variant.partners.length>0,
    different: b.resolved && variant.resolved && Boolean(b.partners.length)!==Boolean(variant.partners.length),
    second: c.partners.length>0,
    gap: cells.some(cell=>!cell.resolved),
  };
});

export const groups = [
  ["contact","Any contact"], ["shared","Both B chains"], ["different","One B chain only"],
  ["second","3HHR chain C"], ["gap","Missing GH coordinates"], ["all","All positions"],
] as const;

export const tracks = interfaces.map(({id,chain},i) => {
  const cells = rows.map(row=>row.cells[i]);
  return { id,chain,cells, positions:cells.filter(cell=>cell.partners.length).length,
    pairs:cells.reduce((sum,cell)=>sum+cell.partners.length,0) };
});
