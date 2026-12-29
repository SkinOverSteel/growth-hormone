import { expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assess, inventory, type Target, type Baseline } from "../scripts/evidence-model";
import { Deferred, inspect, permitted, repeatRevision, verifyPublications } from "../scripts/evidence-probe";
import sources from "../data/sources.json";
import claims from "../data/claims.json";
import products from "../data/products.json";
import trials from "../data/trials.json";
import archive from "../src/lib/archive-context.json";

const url="https://www.fda.gov/example";
function example():Target {
  return {url,sources:[{url,id:"ref",title:"Record",accessed:"2025-12-29"}],references:[],pages:[],trials:[]};
}

it("joins the full inventory to dependent records and rendered-only links",()=>{
  const dir=mkdtempSync(join(tmpdir(),"evidence-test-"));
  try {
    writeFileSync(join(dir,"index.html"),`
      <a href="https://www.fda.gov/example?x=1&amp;y=2#one">One</a>
      <a class="source" href="https://www.fda.gov/example?x=1&amp;y=2#two">Two</a>
      <a href="/axis">Axis</a><a href="https://growth-hormone.com/assays">Lab</a>`);
    const rows=inventory(process.cwd(),dir);
    const refs=new Set(rows.flatMap(t=>t.references));
    expect(rows.flatMap(t=>t.sources)).toHaveLength(sources.length+archive.documents.length);
    for (const [prefix,items] of Object.entries({claim:claims,archive:archive.notes,product:products,trial:trials}))
      for(const item of items) expect(refs.has(prefix+"/"+item.id)).toBe(true);
    const extra=rows.filter(t=>!t.sources.length);
    expect(extra).toMatchObject([{url:url+"?x=1&y=2",pages:["/"]}]);
    expect(rows.filter(t=>t.sources.length && !permitted(new URL(t.url)))).toEqual([]);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

it("retains a changed revision until editorial review and never caches source details",()=>{
  const row=example(), baseline:Baseline={};
  const run=(revision:string)=>assess(row,{state:"reachable",revision},"2026-12-28",baseline);
  expect(run("original")).toEqual([]);
  expect(run("new")).toEqual(["revision-signal"]);
  expect(assess(row,{state:"restricted"},"2026-12-29",baseline)).toEqual(["restricted","review-due"]);
  expect(run("new")).toEqual(["revision-signal"]);
  expect(JSON.stringify(baseline)).not.toMatch(/original|example|Record|2025-12-29/);
  row.sources[0].accessed="2026-12-28";
  expect(run("new")).toEqual([]);
  expect(assess(row,{state:"reachable"},"2026-12-27",baseline)).toEqual(["invalid-date"]);
});

it("rechecks missing URLs and separates access restrictions, challenges, and outages",async()=>{
  for(const [status,state] of [[404,"missing"],[410,"missing"],[403,"restricted"],[429,"transient"],[502,"transient"]] as const){
    let calls=0;
    const result=await inspect(example(),async()=>{calls++;return new Response("error",{status});});
    expect(result.state).toBe(state);
    expect(calls).toBe([403,429].includes(status)?1:2);
  }
  let n=0;
  const recovered=await inspect(example(),async()=>new Response("ok",{status:n++?200:404}));
  expect(recovered.state).toBe("reachable");
  expect(await inspect(example(),async()=>new Response("<title>Just a moment...</title>"))).toMatchObject({state:"restricted"});
  expect(await inspect({...example(),url:url+".pdf"},async()=>new Response("HTML"))).toMatchObject({state:"unexpected"});
  expect(await inspect(example(),async()=>{throw new Deferred();})).toEqual({state:"deferred"});
  expect(await inspect(example(),async()=>{throw Error("timeout");})).toEqual({state:"transient"});
});

it("applies the public host policy on every redirect and discards response bodies",async()=>{
  for(const location of ["http://www.fda.gov/a","https://127.0.0.1/","https://www.fda.gov:8123/","https://name@www.fda.gov/"]){
    let calls=0;
    const result=await inspect(example(),async()=>{calls++;return new Response(null,{status:302,headers:{location}});});
    expect(result.state).toBe("manual");
    expect(calls).toBe(1);
  }
  const result=await inspect(example(),async u=>u.pathname==="/example"
    ?new Response(null,{status:301,headers:{location:"/new"}})
    :new Response("Private response",{headers:{etag:"v2"}}));
  expect(result).toEqual({state:"reachable",status:200,destination:"https://www.fda.gov/new",revision:"v2"});
});

it("checks registry identity and compares posted results and recruitment status",async()=>{
  const row=example();
  row.url="https://clinicaltrials.gov/study/NCT02092077";
  row.trials=[{id:"nct-02092077",source:"ref",status:"terminated",results_posted:false}];
  const probe=(nctId:string,status=200)=>inspect(row,async u=>u.pathname.startsWith("/study/")
    ?new Response("<html>registry</html>",{status}):Response.json({
      protocolSection:{identificationModule:{nctId},statusModule:{
        overallStatus:"COMPLETED",lastUpdatePostDateStruct:{date:"2026-01-10"},
      }},hasResults:true,
    }));
  expect((await probe("NCT02092077")).drift).toEqual(["trial-status","trial-results","registry-updated"]);
  expect(await probe("NCT02092077",403)).toMatchObject({state:"restricted",registryVerified:true});
  expect(await probe("NCT02092077",429)).toMatchObject({state:"transient",drift:["registry-deferred"]});
  expect((await probe("NCT00000000")).drift).toEqual(["registry-unverified"]);
});

it("keeps the queue local and excludes it from an aggregate run",()=>{
  const root=mkdtempSync(join(tmpdir(),"evidence-cli-"));
  try {
    for(const folder of ["dist","data","src/lib"]) mkdirSync(join(root,folder),{recursive:true});
    const data=(path:string,value:unknown)=>writeFileSync(join(root,path),JSON.stringify(value));
    const privateUrl="https://example.invalid/test-citation";
    data("data/sources.json",[{id:"private-test",url:privateUrl,accessed:"2001-01-01",title:"Local record"}]);
    data("data/claims.json",[{id:"test-claim",sources:["private-test"]}]);
    data("data/products.json",[]);
    data("data/trials.json",[]);
    data("src/lib/archive-context.json",{documents:[],notes:[]});
    writeFileSync(join(root,"dist/index.html"),'<a href="'+privateUrl+'">Citation</a>');
    const run=(...args:string[])=>{
      const result=spawnSync(process.execPath,[
        "--experimental-strip-types",join(process.cwd(),"scripts/evidence.ts"),...args,
      ],{cwd:root,encoding:"utf8",env:{...process.env,GITHUB_STEP_SUMMARY:""}});
      // The fixture only contains a disallowed host, so zero live URLs can succeed.
      expect(result.status,result.stderr).toBe(args.includes("--offline") ? 0 : 1);
      expect(result.stdout).toContain("Evidence summary");
      return result.stdout;
    };
    const path=join(root,".editorial/queue.json");
    expect(run("--aggregate")).not.toMatch(/private-test|example.invalid|test-claim/);
    expect(existsSync(path)).toBe(false);
    const report=join(root,".editorial/dashboard.html");
    const history=join(root,".editorial/history.json");
    expect(existsSync(report)).toBe(false);
    expect(existsSync(history)).toBe(false);
    expect(run()).not.toContain("test-claim");
    const row=JSON.parse(readFileSync(path,"utf8")).queue[0];
    expect(row.reasons).toEqual(["manual","review-due"]);
    expect(row.target.references).toEqual(["claim/test-claim"]);
    expect(existsSync(join(root,"dist/.editorial"))).toBe(false);
    const html=readFileSync(report,"utf8");
    const snapshot=readFileSync(history,"utf8");
    expect(html).toContain("claim/test-claim");
    expect(html).toContain("No reachable pages");
    expect(JSON.parse(snapshot)[0].issues[0].url).toBe(privateUrl);
    const id=html.match(/npm run review -- acknowledge ([a-f0-9]{16})/)![1];
    const review=(action:string,key:string,input:string)=>{
      const result=spawnSync(process.execPath,[
        "--experimental-strip-types",join(process.cwd(),"scripts/review.ts"),action,key,
      ],{cwd:root,encoding:"utf8",input:input+"\n"});
      expect(result.stdout+result.stderr).not.toMatch(/private-note|example.invalid/);
      return result.status;
    };
    const journal=join(root,".editorial/reviews.jsonl");
    expect(review("resolve","stale","private-note")).toBe(1);
    expect(review("resolve",id," ")).toBe(1);
    expect(existsSync(journal)).toBe(false);
    expect(review("acknowledge",id,"<private-note>")).toBe(0);
    expect(readFileSync(report,"utf8")).toContain('data-state="Acknowledged"');
    expect(review("resolve",id,"Checked manually")).toBe(0);
    const updated=readFileSync(report,"utf8");
    expect(updated).toContain('data-state="Resolved"');
    expect(updated).toContain("&lt;private-note&gt;");
    expect(updated).not.toContain("<private-note>");
    expect(readFileSync(journal,"utf8").trim().split("\n")).toHaveLength(2);
    run("--offline");
    run("--aggregate");
    expect(readFileSync(report,"utf8")).toBe(updated);
    expect(readFileSync(history,"utf8")).toBe(snapshot);
    expect(JSON.parse(readFileSync(path,"utf8")).queue[0]).toEqual(row);
    expect(run()).not.toContain("private-note");
    expect(readFileSync(report,"utf8")).toContain('data-state="Recurring"');
    expect(review("reopen",id,"prior scan")).toBe(1);
  } finally { rmSync(root,{recursive:true,force:true}); }
});

it("keeps a non-authoritative reply separate from a confirmed publication",async()=>{
  const target={...example(),url:"https://pubmed.ncbi.nlm.nih.gov/1549776/"};
  const check=await inspect(target,async()=>new Response("Checking your browser",{status:203}));
  expect(check.state).toBe("restricted");
  const mismatch=await inspect(target,async()=>new Response("unverified",{status:203}));
  expect(mismatch.state).toBe("unexpected");
  const rows=[{target,check},{target:{...target,url:"https://pubmed.ncbi.nlm.nih.gov/2"},check:mismatch}];
  const total=await verifyPublications(rows,async url=>{
    expect(url.hostname).toBe("www.ebi.ac.uk");
    expect(url.searchParams.get("query")).toContain("EXT_ID:1549776");
    return Response.json({resultList:{result:[
      {source:"MED",id:"1549776",pmid:"1549776",title:"Human growth hormone"},
      {source:"PMC",id:"2",pmid:"2",title:"Wrong index"},
      {source:"MED",id:"2",pmid:"3",title:"Wrong PMID"},
      {source:"MED",id:"2",pmid:"2",title:" "},
    ]}});
  });
  expect(total).toBe(2);
  expect(check.publication?.pmid).toBe("1549776");
  expect(check.status).toBe(203);
  expect(check.state).toBe("restricted");
  expect(mismatch.publication).toBeUndefined();
});

it("deduplicates public identifiers, skips searches and stops on rate limits",async()=>{
  const rows=Array.from({length:31},(_,i)=>({
    target:{...example(),url:"https://pubmed.ncbi.nlm.nih.gov/"+(i+1)},
    check:{state:"unexpected" as const,status:203},
  }));
  let calls=0;
  const total=await verifyPublications([...rows,rows[0],{
    ...rows[0],target:{...example(),url:"https://pubmed.ncbi.nlm.nih.gov/?term=example"},
  }],async()=>{calls++;return new Response(null,{status:429});});
  expect(total).toBe(31);
  expect(calls).toBe(1);
});

it("distinguishes reproducible changes from rotating validators and failed retries",async()=>{
  const first={state:"reachable" as const,revision:"v2"};
  const response=(etag:string)=>async()=>new Response("document",{headers:{etag}});
  expect(await repeatRevision(example(),first,response("v2"))).toBe("revision-signal");
  expect(await repeatRevision(example(),first,response("v3"))).toBe("unstable-validator");
  expect(await repeatRevision(example(),first,async()=>new Response(null,{status:403}))).toBe("revision-unconfirmed");
});
