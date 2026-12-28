import type { Trial } from '../types/data';
import products from '../../data/products.json';
import collections from './collections.json';

const compact = (s:string) => s.toLowerCase().replace(/[^a-z0-9]/g,'');
export function selectTrials(rows:Trial[], filters:Record<string,string>){
  const {query='',min='',max=''}=filters;
  return rows.filter(t=>
    (!filters.collection || collections[filters.collection as keyof typeof collections]?.includes(t.id)) &&
    (['condition','phase','sponsor','status'] as const).every(k=>!filters[k]||filters[k]===t[k]) &&
    (!min||t.enrollment>=Number(min)) && (!max||t.enrollment<=Number(max)) &&
    compact([t.id,t.title,t.intervention].join(' ')).includes(compact(query))
  );
}
export function missingBreakdown(rows:Trial[]){
  const counts:Record<string,number>={};
  for(const row of rows) if(!row.results_posted) counts[row.status]=(counts[row.status]??0)+1;
  return counts;
}
export function relatedBrands(text:string){
  // Match a full formulation before testing the shorter standalone brand.
  const names=text.toLowerCase().replace(/\bnutropin\s*(aq|depot)\b/g,'nutropin$1').split(/[^a-z0-9]+/);
  return products.filter(p=>names.includes(compact(p.brand)));
}
