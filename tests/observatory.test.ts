import { expect,it } from 'vitest';
import { trials } from '../src/lib/data';
import { selectTrials, relatedBrands, missingBreakdown } from '../src/lib/observatory';
import { features } from '../src/lib/archive';
it('separates registry gaps by status and keeps zero enrollment',()=>{
 expect(missingBreakdown(trials)).toEqual({completed:2,terminated:2,withdrawn:1});
 expect(selectTrials(trials,{max:'0',query:'genotropin'}).map(t=>t.id)).toEqual(['nct-00432263']);
 expect(selectTrials(trials,{min:'50',status:'completed',phase:'phase2'}).map(t=>t.id)).toEqual(['nct-03309891']);
 expect(selectTrials(trials,{sponsor:'Pfizer',condition:'absent'})).toHaveLength(0);
 expect(selectTrials(trials,{query:'NCT02092077'})).toHaveLength(1);
});
it('only links explicit brands; resolves historical claim citations',()=>{
 expect(relatedBrands('somatropin')).toHaveLength(0);
 expect(relatedBrands('GX-H9; Genotropin').map(p=>p.id)).toEqual(['genotropin']);
 for(const feature of features)for(const part of feature.parts)expect(part.records.every(c=>c.sources.length>0)).toBe(true);
});
