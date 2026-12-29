import { expect, it } from "vitest";
import { milestones, timelinePath, timelineList, topics } from "../src/lib/scientificTimeline";
import { search } from "../src/lib/search";
import { GET } from "../src/pages/search-index.json";
import { canonicalUrl } from "../src/lib/seo";

it("keeps a unique chronological anchor and source for each event",()=>{
  const years = milestones.map(m=>m.year);
  expect(years).toEqual([...new Set(years)].sort((a,b)=>a-b));
  expect(new Set(milestones.map(m=>m.topic))).toEqual(new Set(Object.keys(topics)));
  expect(timelineList.numberOfItems).toBe(years.length);
  milestones.forEach((m,i)=>{
    expect(new URL(m.source.url).protocol).toBe("https:");
    expect(m.related[0]).toMatch(/^\/[^/]/);
    expect(timelineList.itemListElement[i]).toMatchObject({
      position:i+1,url:canonicalUrl(timelinePath)+"#year-"+m.year,
    });
  });
});

it("dates the papers separately from approvals and archive releases",()=>{
  const event = (year:number)=>milestones.find(m=>m.year===year);
  expect(event(1979)?.source.url).toContain("386136");
  expect(event(1985)?.kind).toBe("FDA approval");
  expect(event(1992)?.source.url).toContain("1549776");
  expect(event(1992)?.related[0]).toContain("3HHR");
  expect(milestones.filter(m=>m.kind==="WHO standard").map(m=>m.year)).toEqual([2001,2020]);
});

it("finds the chronology by title, scientist and structural milestone",async()=>{
  const entries = await (await GET({} as Parameters<typeof GET>[0])).json();
  for(const term of ["scientific evidence timeline","Raben","1992 receptor","1956 pituitary"]){
    const pages = search(entries,term).find(g=>g.label==="Pages");
    expect(pages?.items.map(item=>item.url),term).toContain(timelinePath);
  }
});
