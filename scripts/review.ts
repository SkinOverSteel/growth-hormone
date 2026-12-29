import { appendFileSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dashboard, type Snapshot, type Finding } from "./evidence-dashboard.ts";
import { actions, journal, readReviews, reviewId, type Review } from "./evidence-reviews.ts";

const [command,id,...extra]=process.argv.slice(2);
const action=actions.find(value=>value===command);
if(!action || !id || extra.length) throw Error("Usage: npm run review -- acknowledge|resolve|reopen ID");
const queuePath=".editorial/queue.json";
const historyPath=".editorial/history.json";
const report=".editorial/dashboard.html";

function loadScan(){
  const history:Snapshot[]=JSON.parse(readFileSync(historyPath,"utf8"));
  const {summary,queue}:{summary:Snapshot["summary"];queue:Finding[]}=JSON.parse(readFileSync(queuePath,"utf8"));
  const scan=summary.checkedAt;
  const latest=history.at(-1);
  const matches=queue.filter(row=>reviewId(scan,row.target.url)===id);
  if(latest?.summary.checkedAt!==scan || matches.length!==1 ||
    !latest.issues.some(issue=>issue.url===matches[0].target.url))
    throw Error("Unknown or stale review ID. Refresh the local dashboard.");
  return {history,queue,scan,url:matches[0].target.url};
}

loadScan();
console.log("Enter one line for the private review journal and press Enter.");
const input=createInterface({input:process.stdin});
let note="";
for await(const line of input){ note=line.trim(); break; }
if(!note || note.length>2000) throw Error("A note of 1 to 2000 characters is required.");

const {history,queue,scan,url}=loadScan();
const events=readReviews();
const event:Review={url,scan,action,at:new Date().toISOString(),note};
const html=dashboard(history,queue,[...events,event]);
appendFileSync(journal,JSON.stringify(event)+"\n",{mode:0o600});
writeFileSync(report+".review.tmp",html,{mode:0o600});
renameSync(report+".review.tmp",report);
console.log("Review saved. Refresh the local dashboard.");
