import { reviewId, reviewState, type Review } from "./evidence-reviews.ts";
import { createHash } from "node:crypto";
import { digest, type Check, type Target } from "./evidence-model.ts";

type Summary = {
  checkedAt:string; urls:number; records:number; needsReview:number;
  registryRecords:number; counts:Record<string,number>;
};
export type Finding = {target:Target;check?:Check;reasons:string[]};
export type Snapshot = {
  summary:Summary;
  issues:{url:string; reasons:string[]; marker?:string; status?:number}[];
};

export function appendScan(history:Snapshot[], summary:Summary, queue:Finding[]):Snapshot[] {
  const issues = queue.map(({target,check,reasons})=>({
    url:target.url, reasons, status:check?.status,
    marker:check?.revision ? digest(check.revision).slice(0,12) : undefined,
  }));
  return [...history.filter(s=>s.summary.checkedAt!==summary.checkedAt),{summary,issues}]
    .sort((a,b)=>a.summary.checkedAt.localeCompare(b.summary.checkedAt)).slice(-52);
}

const escapeText = (value:string|number)=>String(value).replaceAll("&","&amp;")
  .replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");

function link(url:string,label:string) {
  try {
    const u=new URL(url);
    if(u.protocol==="https:" && !u.username && !u.password)
      return `<a href="${escapeText(u.href)}" target="_blank" rel="noopener noreferrer">${escapeText(label)} ↗</a>`;
  } catch { /* Render non-link text for unusable addresses. */ }
  return escapeText(label);
}

const filters = `
const controls=document.querySelector("form"), rows=[...document.querySelectorAll("[data-reasons]")];
const state=document.querySelector("#state");
const search=document.querySelector("#search"), reason=document.querySelector("#reason"), age=document.querySelector("#age");
function update(){
  const term=search.value.trim().toLowerCase();
  let visible=0;
  for(const row of rows){
    row.hidden=!!((reason.value && !row.dataset.reasons.split(" ").includes(reason.value)) ||
      (state.value && row.dataset.state!==state.value) || (age.value && row.dataset.age!==age.value) || !row.textContent.toLowerCase().includes(term));
    if(!row.hidden) visible++;
  }
  document.querySelector("output").textContent=visible+" of "+rows.length+" URLs";
}
controls.hidden=false;
controls.oninput=update;
controls.onchange=update;
controls.onsubmit=e=>e.preventDefault();
controls.onreset=()=>requestAnimationFrame(update);
update();
`;

const css = `
*{box-sizing:border-box}body{margin:0 auto;max-width:1150px;padding:clamp(1rem,4vw,3rem);font:16px/1.5 system-ui,sans-serif;background:#f7f7f3;color:#152c32}
header,.line,.metrics,form:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:.8rem}
header,.line{justify-content:space-between}
header{border-top:4px solid;padding-top:1rem;font:600 .82rem monospace;letter-spacing:.06em;color:#196662}
h1,h2{font:normal clamp(2.3rem,5vw,4rem)/1.1 Georgia,serif;margin:1.5rem 0 1rem;letter-spacing:-.03em}
h2{font-size:1.8rem;margin:2rem 0 .6rem}p{margin:.55rem 0;overflow-wrap:anywhere}a{color:#12645e}
.metrics{align-items:stretch;margin:1.5rem 0}.metrics div{flex:1 1 12rem;border-top:2px solid #33847e;padding:.75rem 0}
.metrics b{font:normal 2.35rem Georgia,serif;display:block}.metrics small,small{color:#475c60}
details{border-top:1px solid #c4d2ce;padding:.85rem .3rem;overflow-wrap:anywhere}summary{cursor:pointer;font-weight:600}
summary span{font:500 .82rem/1.5 monospace;color:#88430e;display:block;margin-top:.25rem}
form{margin:.75rem 0 1rem;background:#e3ece8;padding:1rem}input,select,button{max-width:100%;padding:.55rem;font:inherit;background:white;border:1px solid #79918b;color:inherit}
label{max-width:100%;font-size:.85rem}label>*{display:block}form:not([hidden]){align-items:end}button{cursor:pointer}
table{border-collapse:collapse;width:100%;text-align:left;font-size:.91rem;white-space:nowrap}
td,th{padding:.45rem .9rem .45rem 0;border-bottom:1px solid #d3dedb;font-variant-numeric:tabular-nums}
meter{accent-color:#196662;width:7rem;vertical-align:middle}.scroll{overflow:auto}
.history{max-height:17rem}ul{padding-left:1.25rem}output{font-variant-numeric:tabular-nums}
@media print{form:not([hidden]){display:none}.history{max-height:none}}
`;

export function dashboard(history:Snapshot[], queue:Finding[], events:Review[]=[]) {
  const {summary:s}=history.at(-1)!;
  const c=s.counts;
  const previous=history.at(-2);
  const prior=new Set(previous?.issues.map(i=>i.url));
  const current=new Set(queue.map(row=>row.target.url));
  const absent=[...prior].filter(url=>!current.has(url));
  const fresh=queue.filter(row=>!prior.has(row.target.url)).length;
  const reasons=[...new Set(queue.flatMap(row=>row.reasons))].sort();
  const rows=queue.map(({target:t,reasons,check})=>{
    const age=!previous?"Baseline":prior.has(t.url)?"Continuing":"New";
    const notes=events.filter(e=>e.url===t.url);
    const state=reviewState(history,t.url,notes.at(-1));
    const id=reviewId(s.checkedAt,t.url);
    const past=history.flatMap(scan=>{
      const issue=scan.issues.find(i=>i.url===t.url);
      return issue ? [`<li>${escapeText(scan.summary.checkedAt)} · ${escapeText(issue.reasons.join(", "))} ${issue.status??""} ${issue.marker?" · marker "+escapeText(issue.marker):""}</li>`] : [];
    });
    return `<details data-state="${state}" data-age="${age}" data-reasons="${escapeText(reasons.join(" "))}">
      <summary>${escapeText(t.sources[0]?.title||t.url)}<span>${state} · ${age} · ${escapeText(reasons.join(" · "))} ${check?.status?" · HTTP "+check.status:""}</span></summary>
      <p>${link(t.url,t.url)}</p>
      ${t.sources.map(record=>`<p>${escapeText(record.id)} · Last accessed ${escapeText(record.accessed)}</p>`).join("")}
      ${check?.registryVerified?"<p>Registry identity verified separately.</p>":""}
      ${check?.publication?`<p>Europe PMC match · ${link(check.publication.url,check.publication.title)}</p>`:""}
      <p>References · ${escapeText(t.references.join(", ")||"Rendered link only")}</p>
      <p>Pages · ${escapeText(t.pages.join(", ")||"No direct anchor")}</p>
      <strong>Editorial review</strong>
      <p><code>npm run review -- acknowledge ${id}</code></p>
      <p>Use <code>resolve</code> or <code>reopen</code> in place of <code>acknowledge</code>. Enter your note at the prompt, then refresh this report.</p>
      ${notes.length?`<ul>${notes.reverse().map(e=>`<li>${escapeText(e.at)} · ${escapeText(e.action)} · ${escapeText(e.note)}</li>`).join("")}</ul>`:""}
      <strong>Flag history</strong><ul>${past.reverse().join("")}</ul>
    </details>`;
  }).join("");
  const hash=createHash("sha256").update(filters).digest("base64");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
    <title>Evidence reliability · Growth Hormone</title><style>${css}</style></head><body>
    <header>GROWTH HORMONE / PRIVATE EDITORIAL REVIEW <time>${escapeText(s.checkedAt)}</time></header>
    <main><h1>Evidence reliability</h1>
    <p>${s.records} source records · ${s.urls} unique URLs · ${history.length} local scans retained</p>
    ${!c.reachable?"<strong>No reachable pages. Check connectivity before interpreting this scan.</strong>":""}
    <div class="metrics">
      <div>Reachable pages<b>${c.reachable??0} / ${s.urls}</b><small>Original URLs</small></div>
      <div>Registry matches<b>${c.registryVerified??0} / ${s.registryRecords}</b><small>ClinicalTrials.gov API</small></div>
      <div>Publication matches<b>${c.publicationLinksMatched??0}</b><small>Links matched via Europe PMC</small></div>
      <div>Needs review<b>${s.needsReview}</b><small>${previous?fresh+" new · "+(queue.length-fresh)+" continuing":"First local scan"}</small></div>
    </div>
    <p>Coverage measures access and record identity. A match does not establish that a study supports a claim.</p>
    <h2>Verification history</h2>
    <div class="scroll history" tabindex="0"><table><thead><tr><th>Scan (UTC)</th><th>Reachable / URLs</th><th>Review</th><th>Missing</th><th>Revision signals</th><th>Registry</th><th>Publication links</th></tr></thead><tbody>
    ${[...history].reverse().map(({summary:h})=>`<tr><td>${escapeText(h.checkedAt.slice(0,19).replace("T"," "))}</td>
      <td><meter min="0" max="${h.urls||1}" value="${h.counts.reachable??0}"></meter> ${h.counts.reachable??0} / ${h.urls}</td>
      <td>${h.needsReview}</td><td>${h.counts.missing??0}</td><td>${h.counts["revision-signal"]??0}</td>
      <td>${h.counts.registryVerified??0} / ${h.registryRecords}</td><td>${h.counts.publicationLinksMatched??0}</td></tr>`).join("")}
    </tbody></table></div>
    ${absent.length?`<details><summary>${absent.length} no longer flagged since the preceding scan</summary>
      <p>These URLs may have changed or left the inventory. Confirm each outcome against its source.</p>
      <ul>${absent.map(url=>"<li>"+link(url,url)+"</li>").join("")}</ul></details>`:""}
    <div class="line"><h2>Review queue</h2><output aria-live="polite"></output></div>
    <p>Review decisions leave scan counts unchanged. A resolved URL flagged again returns as recurring.</p>
    <form hidden><label>Search<input type="search" id="search" placeholder="URL, claim or page"></label>
    <label>Reason<select id="reason"><option value="">All reasons</option>${reasons.map(r=>"<option>"+escapeText(r)+"</option>").join("")}</select></label>
    <label>History<select id="age"><option value="">All findings</option>${previous?"<option>New</option><option>Continuing</option>":"<option>Baseline</option>"}</select></label>
    <label>Review<select id="state"><option value="">All states</option>
    <option>Open</option><option>Acknowledged</option><option>Resolved</option><option>Recurring</option><option>Changed</option></select></label>
    <button type="reset">Reset</button></form>
    ${rows||"<p>No URLs flagged in this scan.</p>"}</main><script>${filters}</script></body></html>`;
}
