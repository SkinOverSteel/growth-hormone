// Schematic shapes in SVG space. No clinical units or fitted patient data.
export const examples = [
  {label:"Earlier sleep", onset:60},
  {label:"Later sleep", onset:180},
];
export const duration = 480;
export const initial = 120;

export function sample(minute:number,onset:number) {
  const t = minute-onset;
  const pulse = (center:number,width:number) => Math.exp(-(((t-center)/width)**2));
  const height = 82*pulse(60,37)+32*pulse(225,28);
  const phase = t<0 ? "Before sleep" : Math.abs(t-60)<=15 ? "Near the larger peak"
    : Math.abs(t-225)<=15 ? "Near the smaller peak"
    : height<8 ? "Near baseline" : t<60 || (t>150 && t<225) ? "Rising" : "Falling";
  return {y:100-height,phase};
}

export function elapsed(minute:number) {
  return Math.floor(minute/60)+" h "+String(minute%60).padStart(2,"0")+" min";
}
