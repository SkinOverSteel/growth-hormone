import { reviewState, type Review } from "../scripts/evidence-reviews.ts";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { appendScan, dashboard } from "../scripts/evidence-dashboard.ts";

const scan=(minute:number)=>({
  checkedAt:new Date(Date.UTC(2026,0,1,0,minute)).toISOString(),
  urls:3,records:3,needsReview:2,registryRecords:0,counts:{reachable:3},
});
const row=(url:string)=>({
  target:{url,sources:[{url,id:"example",accessed:"2026-01-01",title:"<img onerror=bad>"}],
    pages:[],references:["claim/example"],trials:[]},
  check:{state:"reachable" as const,revision:"secret-marker"},
  reasons:["revision-signal"],
});

it("bounds history, replaces duplicate timestamps and omits raw validators",()=>{
  let history=appendScan([],scan(0),[]);
  for(let i=1;i<=52;i++) history=appendScan(history,scan(i),[]);
  history=appendScan(history,scan(52),[row("https://example.org")]);
  expect(history).toHaveLength(52);
  expect(history[0].summary.checkedAt).toBe(scan(1).checkedAt);
  expect(history.at(-1)?.issues[0].marker).toMatch(/^[a-f0-9]{12}$/);
  expect(JSON.stringify(history)).not.toContain("secret-marker");
});

it("compares URLs and safely renders historical and current records",()=>{
  const first=[row("https://example.org/a"),row("https://example.org/b")];
  const next=[first[1],row("javascript:alert(1)")];
  const history=appendScan([],scan(0),first);
  expect(dashboard(history,first)).toContain('data-age="Baseline"');
  const html=dashboard(appendScan(history,scan(1),next),next);
  expect(html).toContain("1 new · 1 continuing");
  expect(html).toContain("1 no longer flagged");
  expect(html).toContain("https://example.org/a");
  expect(html).toContain("&lt;img onerror=bad&gt;");
  expect(html).not.toMatch(/<img|href="javascript:|secret-marker/);
  const script=html.split("<script>")[1].split("</script>")[0];
  expect(html).toContain("sha256-"+createHash("sha256").update(script).digest("base64"));
});

it("carries acknowledgments only across continuous matching findings",()=>{
  const url="https://example.org/test";
  const finding=row(url);
  const first=appendScan([],scan(0),[finding]);
  const same=appendScan(first,scan(1),[finding]);
  const event:Review={url,scan:scan(0).checkedAt,at:scan(0).checkedAt,action:"acknowledge",note:"Reviewed"};
  expect(reviewState(same,url,event)).toBe("Acknowledged");
  const changed=appendScan(first,scan(1),[{...finding,reasons:["missing"]}]);
  expect(reviewState(changed,url,event)).toBe("Changed");
  expect(reviewState(appendScan(changed,scan(2),[finding]),url,event)).toBe("Changed");
  const gap=appendScan(appendScan(first,scan(1),[]),scan(2),[finding]);
  expect(reviewState(gap,url)).toBe("Recurring");
  expect(reviewState(gap,url,event)).toBe("Recurring");
  expect(reviewState(first,url,{...event,action:"resolve"})).toBe("Resolved");
  expect(reviewState(same,url,{...event,action:"resolve"})).toBe("Recurring");
  expect(reviewState(same,url,{...event,scan:scan(1).checkedAt,action:"reopen"})).toBe("Open");
});
