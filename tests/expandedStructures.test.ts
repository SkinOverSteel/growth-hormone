import {it} from "vitest";
import {extract} from "../scripts/structures.mjs";
for(const id of ["1HGU","1A22","2GF1"]) {
  it("imports the experimental record " + id, async () => {
    const r = await fetch("https://files.rcsb.org/download/"+id+".pdb");
    if(!r.ok) throw Error(String(r.status));
    const pdb = await r.text();
    for(const line of pdb.split("\n").filter(l => /^(DBREF|SSBOND|SEQADV|REMARK 465   +[A-Z]{3})/.test(l))) console.log("META_"+id+" "+line);
    const record = {names:{},contacts:{}};
    const rows = extract(id,pdb,record);
    const data = JSON.stringify({rows,record});
    for(let i=0;i<data.length;i+=900) console.log("TRACE_"+id+" "+data.slice(i,i+900));
  },20000);
}
