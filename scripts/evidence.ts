import { readReviews } from "./evidence-reviews.ts";
import { appendScan, dashboard } from "./evidence-dashboard.ts";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { inventory, assess, type Baseline, type Check, type Target } from "./evidence-model.ts";
import { Deferred, inspect, repeatRevision, verifyPublications } from "./evidence-probe.ts";

const args=process.argv.slice(2);
if (args.some(arg=>!["--aggregate","--offline"].includes(arg))) throw Error("Unknown monitor option");
const aggregate=args.includes("--aggregate");
const offline=args.includes("--offline");
const directory=".editorial";
const snapshot=join(directory,"validators.json");
const baseline:Baseline=existsSync(snapshot) ? JSON.parse(readFileSync(snapshot,"utf8")) : {};
const checkedAt=new Date().toISOString();
const today=checkedAt.slice(0,10);
const targets=inventory(process.cwd(),"dist");

function save(name:string,value:unknown) {
  const file=join(directory,name);
  writeFileSync(file+".tmp",typeof value==="string"?value:JSON.stringify(value,null,2)+"\n",{mode:0o600});
  renameSync(file+".tmp",file);
}

// Space requests per hostname, including redirects and retries. Back off for
// the rest of this scan if a host asks us to slow down.
const next=new Map<string,number>();
const paused=new Set<string>();
const failures=new Map<string,number>();
const deadline=Date.now()+18*60*1000;
async function send(url:URL) {
  const host=url.hostname;
  if (paused.has(host) || Date.now()>=deadline) throw new Deferred();
  const start=Math.max(Date.now(),next.get(host)??0);
  next.set(host,start+(host==="clinicaltrials.gov"?650:1000));
  await wait(Math.max(0,start-Date.now()));
  if (paused.has(host) || Date.now()>=deadline) throw new Deferred();
  const response=await fetch(url,{
    redirect:"manual", signal:AbortSignal.timeout(10000),
    headers:{"user-agent":"GrowthHormoneReference/1.0 (+https://growth-hormone.com/updates)"},
  }).catch(error=>{
    const count=(failures.get(host)??0)+1;
    failures.set(host,count);
    if (count>=4) paused.add(host);
    throw error;
  });
  failures.delete(host);
  if (response.status===429 || (response.status===503 && response.headers.has("retry-after"))) paused.add(host);
  return response;
}

const counts:Record<string,number>={};
const queue:{target:Target;check?:Check;reasons:string[]}[]=[];
const byHost=new Map<string,Target[]>();
for(const target of targets){
  const host=new URL(target.url).hostname;
  if (!byHost.has(host)) byHost.set(host,[]);
  byHost.get(host)!.push(target);
}
const batches=[...byHost.values()].sort((a,b)=>b.length-a.length);
async function worker(){
  for(let batch=batches.shift();batch;batch=batches.shift()){
    for(const target of batch){
      const check=offline?undefined:await inspect(target,send);
      const reasons=assess(target,check??{state:"reachable"},today,baseline);
      const revision=reasons.indexOf("revision-signal");
      if (revision>=0 && check && !check.registryVerified)
        reasons[revision]=await repeatRevision(target,check,send);
      if (check?.registryVerified) counts.registryVerified=(counts.registryVerified??0)+1;
      if (check?.status && (check.state==="unexpected" || check.status===203)) {
        const key="http-"+check.status;
        counts[key]=(counts[key]??0)+1;
      }
      if (check?.revision) counts.withValidator=(counts.withValidator??0)+1;
      if (check?.state==="reachable") counts.reachable=(counts.reachable??0)+1;
      for(const reason of reasons) counts[reason]=(counts[reason]??0)+1;
      if (reasons.length) queue.push({target,check,reasons});
    }
  }
}
await Promise.all(Array.from({length:6},worker));
if (!offline) {
  counts.publicationIdsEligible=await verifyPublications(queue,send);
  counts.publicationLinksMatched=queue.filter(row=>row.check?.publication).length;
}
const summary={
  checkedAt,offline,records:targets.reduce((n,t)=>n+t.sources.length,0),
  registryRecords:targets.filter(t=>/^https:\/\/clinicaltrials\.gov\/study\/NCT\d{8}$/.test(t.url)).length,
  urls:targets.length,renderedOnly:targets.filter(t=>!t.sources.length).length,
  needsReview:queue.length,counts,
};
mkdirSync(directory,{recursive:true,mode:0o700});
if(!offline) save("validators.json",baseline);
if(!aggregate){
  const priority=(reasons:string[])=>reasons.includes("missing") ? 0 :
    reasons.some(s=>s.startsWith("trial-") || s==="revision-signal" || s==="registry-updated") ? 1 : 2;
  queue.sort((a,b)=>priority(a.reasons)-priority(b.reasons)||a.target.url.localeCompare(b.target.url));
  save(offline?"dates.json":"queue.json",{summary,queue});
  if(!offline){
    const path=join(directory,"history.json");
    const history=appendScan(existsSync(path)?JSON.parse(readFileSync(path,"utf8")):[],summary,queue);
    save("history.json",history);
    save("dashboard.html",dashboard(history,queue,readReviews()));
    console.log("Open .editorial/dashboard.html locally for evidence review.");
  }
}
console.log("Evidence summary "+JSON.stringify(summary));
if (aggregate && process.env.GITHUB_STEP_SUMMARY) {
  const lines=[
    "## Evidence check",
    "",
    `${summary.records} source records · ${summary.urls} unique URLs · ${summary.needsReview} to review`,
    "",
    "| Signal | Count |",
    "| --- | ---: |",
    ...Object.entries(counts).sort().map(([key,total])=>"| "+key+" | "+total+" |"),
    "",
    "Counts may overlap. Run npm run evidence locally for a private queue.",
    "",
  ];
  appendFileSync(process.env.GITHUB_STEP_SUMMARY,lines.join("\n"));
}
// Infrastructure failures should not masquerade as a complete check.
if (!offline && !counts.reachable) process.exitCode=1;
