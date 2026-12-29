import { canonicalUrl } from "../src/lib/seo";
import { expect, it } from "vitest";
import { atlasEntries } from "../src/lib/atlas";
import { functionAtlas, hub, paths, resources } from "../src/lib/discovery";
import { PRIMARY_LINKS, NAV_GROUPS } from "../src/lib/nav";
import { search } from "../src/lib/search";
import { GET as sitemap } from "../src/pages/sitemap.xml.ts";
import { GET as index } from "../src/pages/search-index.json.ts";

it("covers the atlas and every guided stop exactly once in the directory",()=>{
  const urls=new Set(resources.map(r=>r.url));
  expect(urls.size).toBe(resources.length);
  for(const entry of atlasEntries) expect(urls.has(entry.url)).toBe(true);
  for(const path of paths) for(const [url] of path.steps) expect(urls.has(url)).toBe(true);
  expect(PRIMARY_LINKS.some(l=>l.href===hub.url)).toBe(true);
  expect(NAV_GROUPS.flatMap(g=>g.links).some(l=>l.href===hub.url)).toBe(true);
});

it("exposes the collection to site search and lists all destinations once in the sitemap",async()=>{
  const xml=await (await sitemap({} as never)).text();
  const entries=await (await index({} as never)).json();
  for(const {url} of [hub,...resources]){
    expect(xml.split("<loc>"+canonicalUrl(url)+"</loc>")).toHaveLength(2);
  }
  const hits=search(entries,"scientific discovery hub").flatMap(g=>g.items);
  expect(hits.map(h=>h.url)).toContain(hub.url);
});

it("includes the sexual function atlas in discovery and molecular searches",async()=>{
  expect(resources.filter(item=>item.url===functionAtlas.url)).toEqual([functionAtlas]);
  const entries=await (await index({} as never)).json();
  for(const query of ["nitric oxide","cGMP","PDE5","sexual function molecular atlas"]){
    expect(search(entries,query).flatMap(g=>g.items.map(i=>i.url))).toContain(functionAtlas.url);
  }
});
