import {it, expect} from 'vitest';
import {archiveSource,features} from '../src/lib/archive';
import {getProduct} from '../src/lib/data';
import {readFileSync} from 'node:fs';
const paths=['hgh-doping-files','secretagogue-boom','billion-dollar-height-industry','hgh-black-market','recombinant-revolution'];
it.each(paths)('resolves primary records, products and routes for %s',slug=>{
 const story=features.find(x=>x.slug===slug)!;
 expect(story).toBeDefined();
 expect(story.parts.length).toBeGreaterThanOrEqual(5);
 const urls=new Set<string>();
 for(const p of story.parts){
   expect(p.records.length).toBeGreaterThan(0);
   for(const c of p.records)for(const id of c.sources)urls.add(archiveSource(id).url);
 }
 expect(urls.size).toBeGreaterThanOrEqual(4);
 for(const id of story.products)expect(getProduct(id)).toBeDefined();
 expect(readFileSync('src/pages/sitemap.xml.ts','utf8')).toContain(`/archive/${slug}`);
});
