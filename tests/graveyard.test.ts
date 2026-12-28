import {expect,it} from 'vitest';
import {trials,products,getSource} from '../src/lib/data';
import {studyFiles,productFiles,program} from '../src/lib/graveyard';

it('covers each closed trial and historical product once with evidence',()=>{
  expect(studyFiles.map(x=>x.id).sort()).toEqual(trials.filter(t=>['terminated','withdrawn'].includes(t.status)).map(t=>t.id).sort());
  expect(productFiles.map(x=>x.id).sort()).toEqual(products.filter(p=>p.status!=='listed').map(p=>p.id).sort());
  for(const item of [...studyFiles,...productFiles,program]) expect(getSource(item.source).url).toMatch(/^https:/);
});
it('distinguishes program, extension, recruitment and unexplained closure',()=>{
  const label=(id:string)=>studyFiles.find(x=>x.id===id)?.reason;
  expect(label('nct-01909479')).toBe('Extension only');
  expect(label('nct-00630487')).toBe('Recruitment');
  expect(label('nct-00527046')).toBe('Reason not recorded');
  expect(program.id).toBe('somavaratan');
});
