import { existsSync, readFileSync } from "node:fs";
import { digest } from "./evidence-model.ts";
import type { Snapshot } from "./evidence-dashboard.ts";

export const journal=".editorial/reviews.jsonl";
export const actions=["acknowledge","resolve","reopen"] as const;
export type Review={
  url:string;
  scan:string;
  at:string;
  action:typeof actions[number];
  note:string;
};

export function readReviews():Review[] {
  if(!existsSync(journal)) return [];
  try {
    return readFileSync(journal,"utf8").split("\n").filter(Boolean).map(line=>{
      const event=JSON.parse(line);
      if(!actions.includes(event.action) ||
        ![event.url,event.scan,event.at,event.note].every(v=>typeof v==="string")) throw Error();
      return event;
    });
  } catch {
    throw Error("Cannot read the local review journal. Check its JSON lines before continuing.");
  }
}

export function reviewId(scan:string,url:string) {
  return digest(JSON.stringify([scan,url])).slice(0,16);
}

export function reviewState(history:Snapshot[],url:string,last?:Review) {
  const scans=history.map(s=>s.issues.find(i=>i.url===url));
  const current=scans.at(-1)!;
  const reviewed=last ? history.findIndex(s=>s.summary.checkedAt===last.scan) : -1;
  if(last && reviewed===history.length-1)
    return last.action==="resolve"?"Resolved":last.action==="acknowledge"?"Acknowledged":"Open";
  if(!scans.at(-2) && scans.slice(0,-1).some(Boolean)) return "Recurring";
  if(!last || last.action==="reopen") return "Open";
  if(last.action==="resolve") return "Recurring";
  // Carry an acknowledgment only across uninterrupted, identical findings.
  if(reviewed<0) return "Open";
  const reasons=JSON.stringify([...current.reasons].sort());
  for(const issue of scans.slice(reviewed)) {
    if(!issue) return "Recurring";
    if(issue.marker!==current.marker || issue.status!==current.status ||
      JSON.stringify([...issue.reasons].sort())!==reasons) return "Changed";
  }
  return "Acknowledged";
}
