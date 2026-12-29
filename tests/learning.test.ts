import { expect, it } from "vitest";
import { paths } from "../src/lib/discovery";
import { activeGuide, progress, stepUrl } from "../src/lib/learning";

function memory(){
  const items=new Map<string,string>();
  return {
    getItem:(key:string)=>items.get(key)??null,
    setItem:(key:string,value:string)=>{items.set(key,value);},
    removeItem:(key:string)=>{items.delete(key);},
  };
}

it("maps every share link to a single step without including browser state",()=>{
  const seen=new Set<string>();
  for(const path of paths) for(const [url,,prompt] of path.steps){
    expect(seen.has(url)).toBe(false);
    seen.add(url);
    expect(prompt.length).toBeGreaterThan(20);
    const link=new URL(stepUrl(url,path.id),"https://growth-hormone.com");
    expect(link.pathname).toBe(url);
    expect([...link.searchParams]).toEqual([["guide",path.id]]);
    expect(activeGuide(link.search+"&entry=3HHR",path.id)).toBe(true);
    expect(activeGuide("",path.id)).toBe(false);
    expect(activeGuide("?guide=unknown",path.id)).toBe(false);
    expect(activeGuide(link.search+"&guide=other",path.id)).toBe(false);
  }
});

it("keeps explicit completion per path, including undo, revisit and reset",()=>{
  const db=memory();
  const urls=["/a","/b","/c"];
  const read=(id="one")=>progress(id,urls,db);
  const first=read();
  expect(first.count).toBe(0);
  first.mark("/c",true);
  first.mark("/c",true);
  first.mark("/other",true);
  expect(read().count).toBe(1);
  expect(read().next).toBe("/a");
  read().mark("/a",true);
  read().mark("/b",true);
  expect(read().next).toBeUndefined();
  read().mark("/b",false);
  expect(read().next).toBe("/b");
  read("two").mark("/a",true);
  read().reset();
  expect(read().count).toBe(0);
  expect(read("two").count).toBe(1);
});

it("handles stale steps, malformed data and blocked storage",()=>{
  const db=memory();
  const urls=["/a"];
  progress("test",["/removed"],db).mark("/removed",true);
  expect(progress("test",urls,db).count).toBe(0);
  expect(progress("test",urls,{...db,getItem:()=>"{"}).count).toBe(0);
  const blocked=()=>{throw Error("unavailable");};
  const state=progress("test",urls,{getItem:blocked,setItem:blocked,removeItem:blocked});
  expect(state.available).toBe(false);
  state.mark("/a",true);
  expect(state.count).toBe(1);
  state.reset();
  expect(state.count).toBe(0);
});
