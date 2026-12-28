import { expect,it } from 'vitest';
import { readFileSync } from 'node:fs';
import {trials} from '../src/lib/data';
import {GET} from '../src/pages/search-index.json';
import {search} from '../src/lib/search';

it('audits exactly the missing-result cohort with review notes and inspectable leads',()=>{
 const rows=JSON.parse(readFileSync('src/lib/disclosures.json','utf8')) as Array<{id:string,kind:string,note:string,links:{url:string,label:string}[]}>;
 expect(rows.map(r=>r.id).sort()).toEqual(trials.filter(t=>!t.results_posted).map(t=>t.id).sort());
 for(const r of rows){
  expect(r.note.length).toBeGreaterThan(45);
  if(!['open','zero'].includes(r.kind)) expect(r.links.length).toBeGreaterThan(0);
  for(const l of r.links)expect(new URL(l.url).protocol).toBe('https:');
  if(r.kind==='zero')expect(trials.find(t=>t.id===r.id)?.enrollment).toBe(0);
 }
 expect(rows.find(r=>r.id==='nct-02092077')?.kind).toBe('public');
 expect(rows.find(r=>r.id==='nct-05391620')?.kind).toBe('journal');
 expect(rows.find(r=>r.id==='nct-00074529')?.kind).toBe('linked');
 expect(rows.find(r=>r.id==='nct-00490191')?.kind).toBe('possible');
});
it('finds the files from a disclosure search',async()=>{
 const entries=await (await GET({} as Parameters<typeof GET>[0])).json();
 expect(search(entries,'unpublished').flatMap(g=>g.items.map(x=>x.url))).toContain('/archive/unpublished-files');
});
