import type { Check, Target } from "./evidence-model.ts";

// External URLs also appear in rendered HTML. Do not fetch arbitrary destinations.
const allowed = new Set(`
www.ebi.ac.uk
academic.oup.com
adc.bmj.com
clinicaltrials.gov
dailymed.nlm.nih.gov
doi.org
nibsc.org
pmc.ncbi.nlm.nih.gov
portlandpress.com
pubmed.ncbi.nlm.nih.gov
purplebooksearch.fda.gov
rest.uniprot.org
www.accessdata.fda.gov
www.aging.senate.gov
www.courtlistener.com
www.ema.europa.eu
www.fda.gov
www.federalregister.gov
www.frontiersin.org
www.ftc.gov
www.gene.com
www.govinfo.gov
www.jci.org
uroweb.org
www.justice.gov
www.law.cornell.edu
www.ncbi.nlm.nih.gov
www.nice.org.uk
www.niddk.nih.gov
www.proteinatlas.org
www.rcsb.org
www.sec.gov
www.abc.net.au
www.usada.org
www.wada-ama.org
www.eurekaselect.com
link.springer.com
onlinelibrary.wiley.com
www.nejm.org
journals.lww.com
www.tandfonline.com
www.sciencedirect.com
www.nature.com
files.rcsb.org
`.trim().split(/\s+/));

export function permitted(url:URL) {
  return url.protocol==="https:" && !url.username && !url.password && !url.port && allowed.has(url.hostname);
}

export function classify(status:number):Check["state"] {
  if (status===404 || status===410) return "missing";
  if ([401,403,407,451].includes(status)) return "restricted";
  if (status===429 || status===408 || status>=500) return "transient";
  return status===200 ? "reachable" : "unexpected";
}

async function prefix(response:Response, limit:number) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks:Buffer[] = [];
  let size = 0;
  try {
    while (size<limit) {
      const {done,value}=await reader.read();
      if (done) break;
      chunks.push(Buffer.from(value.subarray(0,limit-size)));
      size+=value.length;
    }
  } finally { await reader.cancel(); }
  return Buffer.concat(chunks).toString("utf8");
}

export class Deferred extends Error {}

type Send = (url:URL)=>Promise<Response>;
async function request(start:string,send:Send,registry=false):Promise<Check & {body?:string}> {
  let url = new URL(start);
  try {
    for (let i=0;i<=5;i++) {
      if (!permitted(url)) return {state:"manual"};
      const response = await send(url);
      const {status,headers}=response;
      const location=headers.get("location");
      if ([301,302,303,307,308].includes(status) && location) {
        await response.body?.cancel();
        url = new URL(location,url);
        continue;
      }
      const state=classify(status);
      const destination = url.origin+url.pathname;
      if (status===203) {
        const html=await prefix(response,8000);
        const challenge=/captcha|checking your browser|are you human|verify you|proof.of.work|access denied|browser challenge/i.test(html);
        return {status,state:challenge ? "restricted" : "unexpected",destination};
      }
      if (state!=="reachable") {
        await response.body?.cancel();
        return {status,state,destination};
      }
      const body=await prefix(response,registry?4000000:16000);
      if (/captcha|checking your browser|<title[^>]*>\s*(?:access denied|just a moment|attention required|robot check|verifying you are human)/i.test(body.slice(0,4500)))
        return {state:"restricted",status,destination};
      if (!body.trim() || (/\.pdf$/i.test(new URL(start).pathname) && !body.includes("%PDF-")) ||
          /<title[^>]*>\s*(?:404|page not found|not found)/i.test(body))
        return {state:"unexpected",status,destination};
      const revision=headers.get("last-modified") || headers.get("etag") || undefined;
      return {state,status,destination,revision,body};
    }
    return {state:"unexpected"};
  } catch (error) { return {state:error instanceof Deferred ? "deferred" : "transient"}; }
}

export async function inspect(target:Target, send:Send):Promise<Check> {
  let result=await request(target.url,send);
  if (result.state==="missing" || (result.state==="transient" && result.status!==429))
    result=await request(target.url,send);
  const {body,...check}=result;
  const match=target.url.match(/^https:\/\/clinicaltrials\.gov\/study\/(NCT\d{8})$/);
  if (!match) return check;
  // HTML availability and public API identity are independent signals.
  if (check.state==="deferred" || check.status===429)
    return {...check,drift:["registry-deferred"]};
  // The study page can be a generic HTML shell. Check the exact registry record too.
  const api=await request("https://clinicaltrials.gov/api/v2/studies/"+match[1],send,true);
  if (api.state!=="reachable") return {...check,revision:undefined,drift:["registry-"+api.state]};
  try {
    const record=JSON.parse(api.body!);
    const protocol=record.protocolSection;
    const status=protocol.statusModule.overallStatus;
    const updated=protocol.statusModule.lastUpdatePostDateStruct?.date;
    if (protocol.identificationModule.nctId!==match[1] || typeof status!=="string" ||
        typeof record.hasResults!=="boolean" || !updated) throw Error();
    const drift:string[]=[];
    if (target.trials.some(t=>t.status!==status.toLowerCase())) drift.push("trial-status");
    if (target.trials.some(t=>t.results_posted!==record.hasResults)) drift.push("trial-results");
    if (target.sources.some(s=>s.accessed<updated)) drift.push("registry-updated");
    return {...check,registryVerified:true,revision:JSON.stringify([updated,status,record.hasResults]),drift};
  } catch { return {...check,revision:undefined,drift:["registry-unverified"]}; }
}

// A secondary index can confirm the publication identity without validating
// the original response or the claim. Only send public numeric identifiers.
export async function verifyPublications(rows:{target:Target;check?:Check}[],send:Send) {
  const pending=new Map<string,Check[]>();
  for (const {target,check} of rows) {
    if (!check || ![203,403].includes(check.status??0)) continue;
    const id=target.url.match(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/([1-9]\d{0,8})\/?$/)?.[1];
    if (!id) continue;
    if (!pending.has(id)) pending.set(id,[]);
    pending.get(id)!.push(check);
  }
  const ids=[...pending.keys()];
  for (let i=0;i<ids.length;i+=25) {
    const batch=ids.slice(i,i+25);
    const query="SRC:MED AND ("+batch.map(id=>"EXT_ID:"+id).join(" OR ")+")";
    const url=new URL("https://www.ebi.ac.uk/europepmc/webservices/rest/search");
    url.search=new URLSearchParams({query,format:"json",pageSize:"25",resultType:"lite"}).toString();
    const reply=await request(url.href,send,true);
    if (reply.status===429 || reply.state==="deferred") break;
    if (reply.state!=="reachable" || reply.destination!==url.origin+url.pathname) continue;
    try {
      const records=JSON.parse(reply.body!).resultList.result;
      if (!Array.isArray(records)) continue;
      for (const item of records) {
        if (item?.source!=="MED" || !batch.includes(item.id) || item.pmid!==item.id ||
            typeof item.title!=="string" || !item.title.trim()) continue;
        for (const check of pending.get(item.id)!) {
          check.publication={pmid:item.id,title:item.title.trim(),url:"https://europepmc.org/article/MED/"+item.id};
        }
      }
    } catch { continue; }
  }
  return ids.length;
}

export async function repeatRevision(target:Target, first:Check, send:Send) {
  const second=await inspect(target,send);
  if (second.state!=="reachable" || !second.revision) return "revision-unconfirmed";
  return first.revision===second.revision ? "revision-signal" : "unstable-validator";
}
