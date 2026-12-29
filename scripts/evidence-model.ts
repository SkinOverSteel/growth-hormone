import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createHash } from "node:crypto";

type Source = { id:string; url:string; accessed:string; title:string };
type Note = { id:string; sources:string[] };
type Trial = { id:string; source:string; status:string; results_posted:boolean };
export type Target = {
  url:string;
  sources:Source[];
  references:string[];
  pages:string[];
  trials:Trial[];
};

export function inventory(root:string, dist:string) {
  const read = <T>(path:string):T => JSON.parse(readFileSync(join(root,path),"utf8"));
  const archive = read<{documents:Source[];notes:Note[]}>("src/lib/archive-context.json");
  const sources = [...read<Source[]>("data/sources.json"),...archive.documents];
  const targets = new Map<string,Target>();
  function add(input:string) {
    const url = new URL(input);
    url.hash = "";
    let row = targets.get(url.href);
    if (!row) {
      row = {url:url.href,sources:[],references:[],pages:[],trials:[]};
      targets.set(url.href,row);
    }
    return row;
  }
  const byId = new Map<string,Target>();
  for (const source of sources) {
    const row = add(source.url);
    if (byId.has(source.id)) throw Error("Duplicate citation ID");
    byId.set(source.id,row);
    row.sources.push(source);
  }
  function attach(id:string, ref:string) {
    const row = byId.get(id);
    if (!row) throw Error("Unresolved citation ID");
    row.references.push(ref);
    return row;
  }
  for (const c of read<Note[]>("data/claims.json"))
    for (const id of c.sources) attach(id,"claim/"+c.id);
  for (const n of archive.notes)
    for (const id of n.sources) attach(id,"archive/"+n.id);
  for (const p of read<{id:string;label_source:string}[]>("data/products.json"))
    attach(p.label_source,"product/"+p.id);
  for (const t of read<Trial[]>("data/trials.json"))
    attach(t.source,"trial/"+t.id).trials.push({id:t.id,source:t.source,status:t.status,results_posted:t.results_posted});

  // Also catch paper and archive links outside the structured catalog.
  function walk(dir:string) {
    for (const entry of readdirSync(dir,{withFileTypes:true})) {
      const path = join(dir,entry.name);
      if (entry.isDirectory()) walk(path);
      if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
      const route = "/"+relative(dist,path).split(sep).join("/").replace(/(?:^|\/)index\.html$|\.html$/,"");
      const html = readFileSync(path,"utf8");
      const seen = new Set<Target>();
      for (const match of html.matchAll(/<a\b[^>]*?\shref=["']((?:https?:)?\/\/[^"']+)["']/gi)) {
        const url = new URL(match[1].replace(/&amp;|&#38;|&#x26;/gi,"&"),"https://growth-hormone.com");
        if (url.hostname!=="growth-hormone.com") seen.add(add(url.href));
      }
      for (const row of seen) row.pages.push(route);
    }
  }
  walk(dist);
  if (![...targets.values()].some(row=>row.pages.length)) throw Error("Build the reference before scanning");
  return [...targets.values()].sort((a,b)=>a.url.localeCompare(b.url));
}

export type Check = {
  state:"reachable"|"missing"|"restricted"|"transient"|"unexpected"|"manual"|"deferred";
  status?:number;
  destination?:string;
  publication?:{pmid:string;title:string;url:string};
  registryVerified?:boolean;
  revision?:string;
  drift?:string[];
};

export type Baseline = Record<string,{review:string;marker:string}>;
export const digest = (text:string)=>createHash("sha256").update(text).digest("hex");

export function assess(row:Target, check:Check, today:string, baseline:Baseline) {
  const reasons = check.state==="reachable" ? [] : [String(check.state)];
  const dates = row.sources.map(s=>s.accessed);
  if (dates.some(day=>!Number.isFinite(Date.parse(day)) || day>today)) reasons.push("invalid-date");
  if (dates.some(day=>Date.parse(today)-Date.parse(day)>=365*86400000)) reasons.push("review-due");
  if (check.drift?.length) reasons.push(...check.drift);
  const key = digest(row.url);
  const review = digest(JSON.stringify(row.sources.map(s=>[s.id,s.accessed]).sort()));
  const prior = baseline[key];
  // Keep drift visible until an editor changes the recorded review date.
  if ((check.state==="reachable" || check.registryVerified) && check.revision) {
    const marker = digest(check.revision);
    if (!prior || prior.review!==review) baseline[key]={review,marker};
    else if (prior.marker!==marker) reasons.push("revision-signal");
  }
  return reasons;
}
