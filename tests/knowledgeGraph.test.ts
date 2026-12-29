import { expect, it } from "vitest";
import { connections, graphSources, nodes } from "../src/lib/knowledgeGraph";
import { position } from "../src/lib/graphControls";
import { GET } from "../src/pages/search-index.json";
import { search } from "../src/lib/search";

it("keeps every node reachable from GH without loops or duplicate pairs",()=>{
  const seen = new Set(["gh"]);
  const pairs = new Set<string>();
  for(const {from,to} of connections){
    expect(from).not.toBe(to);
    const key = [from,to].sort().join("/");
    expect(pairs.has(key)).toBe(false);
    pairs.add(key);
  }
  for(const key of seen) for(const {from,to} of connections){
    if(key===from) seen.add(to);
    if(key===to) seen.add(from);
  }
  expect([...seen].sort()).toEqual(Object.keys(nodes).sort());
});

it("links every assertion to its sources and matches paper and PDB nodes to the cited record",()=>{
  expect(graphSources.length).toBeGreaterThan(0);
  for(const {from,to,claim,sources} of connections){
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.map(s=>s.id)).toEqual(claim.sources);
    for(const key of [from,to]){
      const n = nodes[key];
      if(n.kind==="Paper"){
        expect(claim.sources).toContain(n.sourceId);
        expect(sources.map(s=>s.url)).toContain(n.href);
      }
      if(n.kind==="Structure") expect(claim.sources).toContain("rcsb-"+key);
    }
  }
});

it("gives every neighbor a separate position inside the diagram",()=>{
  for(const key of Object.keys(nodes)){
    const edges = connections.filter(e=>e.from===key || e.to===key);
    const points = edges.map((_,i)=>position(i,edges.length));
    expect(new Set(points.map(p=>p.path)).size).toBe(edges.length);
    expect(points.every(p=>p.x>0 && p.x<100 && p.y>0 && p.y<100)).toBe(true);
  }
});

it("discovers the graph in site search",async()=>{
  const entries = await (await GET({} as Parameters<typeof GET>[0])).json();
  for(const term of ["knowledge graph","molecular network","evidence links"]){
    const pages = search(entries,term).find(g=>g.label==="Pages");
    expect(pages?.items.map(item=>item.url),term).toContain("/molecule/graph");
  }
});
