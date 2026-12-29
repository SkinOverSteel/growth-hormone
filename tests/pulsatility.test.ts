import { expect, it } from "vitest";
import { sample, examples, duration, elapsed } from "../src/lib/pulsatility";

it("holds the curve constant while shifting sleep timing",()=>{
  const [a,b] = examples.map(e=>e.onset);
  expect(b-a).toBe(120);
  for(let m=0;m<=duration;m+=15){
    const point = sample(m,a);
    expect(point.y).toBeGreaterThan(0);
    expect(point.y).toBeLessThanOrEqual(100);
    if(m+120<=duration) expect(point).toEqual(sample(m+120,b));
  }
  expect(sample(120,a).phase).toBe("Near the larger peak");
  expect(sample(120,b).phase).toBe("Before sleep");
  expect(sample(240,b).phase).toBe("Near the larger peak");
  expect(sample(240,a).phase).toBe("Near baseline");
  expect(elapsed(330)).toBe("5 h 30 min");
});
