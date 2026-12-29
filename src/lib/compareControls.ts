import { compare, canOverlay, type Panel } from "./compareStructures";
import { isIgf, igfBonds, structures } from "./structureRecords";

export function mountComparison(root: HTMLElement) {
  const sections = [...root.querySelectorAll("section")];
  const canvases = sections.map(el => el.querySelector("canvas")!);
  const combined = root.querySelector<HTMLCanvasElement>(".combined")!;
  const sync = root.querySelector<HTMLInputElement>("#sync")!;
  const toggle = root.querySelector<HTMLButtonElement>("#overlay")!;
  const status = root.querySelector<HTMLElement>(".status")!;
  const panels: Panel[] = [];
  const colors = sections.map(section => [0,1,2].map(i =>
    getComputedStyle(section).getPropertyValue("--c"+i).trim()));
  if (![...canvases,combined].every(c => c.getContext("2d"))) return;

  let overlay = false;
  let frame = 0;
  const zero = {yaw:0,pitch:0,zoom:1};
  function draw() {
    frame = 0;
    const paths = compare(panels[0],panels[1]);
    const layers = paths.map((path,i) => path.map(segment => ({...segment,i})));
    const frames = overlay ? [layers.flat().sort((a,b) => a.depth-b.depth)] : layers;
    frames.forEach((segments,index) => {
      const ctx = (overlay ? combined : canvases[index]).getContext("2d")!;
      ctx.setTransform(2,0,0,2,0,0);
      ctx.clearRect(0,0,500,500);
      ctx.lineCap = "round";
      const rings = new Map<string,{x:number,y:number}>();
      for (const {a,b,depth,i} of segments) {
        const panel = panels[i];
        const model = structures.find(s => s.id === panel.id)!;
        const width = (segments.length > 300 ? 5 : 8)*Math.sqrt(panel.zoom);
        ctx.beginPath();
        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);
        ctx.lineWidth = width+2;
        ctx.strokeStyle = "#10242c";
        ctx.stroke();
        ctx.lineWidth = width;
        ctx.strokeStyle = colors[i][model.chains.findIndex(([chain]) => chain === a.chain)];
        ctx.globalAlpha = .8 + depth*.19;
        ctx.stroke();
        ctx.globalAlpha = 1;
        if (overlay && isIgf(panel.id)) {
          const anchors: readonly number[] = igfBonds[panel.id].flat();
          for (const point of [a,b]) {
            if (anchors.includes(point.number)) rings.set(i+"-"+point.number,point);
          }
        }
      }
      for (const p of rings.values()) {
        ctx.beginPath();
        ctx.arc(p.x,p.y,6,0,Math.PI*2);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "white";
        ctx.stroke();
      }
    });
  }
  function redraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function linkFrom(i: number) {
    if (sync.checked) {
      const {yaw,pitch,zoom} = panels[i];
      Object.assign(panels[1-i],{yaw,pitch,zoom});
    }
    redraw();
  }
  function layout() {
    toggle.disabled = !canOverlay(panels[0].id,panels[1].id);
    if (toggle.disabled) overlay = false;
    toggle.setAttribute("aria-pressed",String(overlay));
    toggle.textContent = overlay ? "Side by side" : "Overlay IGFs";
    combined.hidden = !overlay;
    if (overlay) sync.checked = true;
    sync.disabled = overlay;
    canvases.forEach((c,i) => {
      c.hidden = overlay;
      sections[i].querySelector<HTMLElement>(".tools")!.hidden = overlay && i === 1;
    });
    status.textContent = overlay
      ? panels[0].id+" in teal · "+panels[1].id+" in amber · White rings mark the six alignment positions."
      : toggle.disabled ? "Side by side. Overlay requires two different IGF entries."
      : "IGFs aligned at six cysteines. Choose Overlay IGFs to see both traces together.";
    linkFrom(0);
  }
  function load(i: number) {
    const section = sections[i];
    const select = section.querySelector("select")!;
    const model = structures.find(s => s.id === select.value)!;
    const boxes = [...section.querySelectorAll<HTMLElement>("[data-entry]")];
    boxes.forEach(el => el.hidden = el.dataset.entry !== model.id);
    const inputs = [...boxes.find(el => !el.hidden)!.querySelectorAll("input")];
    const camera = panels[i] ?? zero;
    panels[i] = {yaw:camera.yaw,pitch:camera.pitch,zoom:camera.zoom,id:model.id,chains:[]};
    function update() {
      const chains = inputs.filter(el => el.checked).map(el => el.value);
      panels[i].chains = chains;
      inputs.forEach(el => el.disabled = el.checked && chains.length === 1);
      canvases[i].setAttribute("aria-label",model.name+" · "+model.id+" · Chains "+chains.join(", "));
      redraw();
    }
    inputs.forEach(el => {
      el.checked = true;
      el.hidden = inputs.length === 1;
      el.onchange = update;
    });
    update();
  }
  function action(i: number, key: string) {
    const p = panels[i];
    switch (key) {
      case "Left": p.yaw -= .2; break;
      case "Right": p.yaw += .2; break;
      case "Up": p.pitch += .2; break;
      case "Down": p.pitch -= .2; break;
      case "Zoom in": p.zoom = Math.min(4,p.zoom*1.2); break;
      case "Zoom out": p.zoom = Math.max(.6,p.zoom/1.2); break;
      case "Reset": Object.assign(p,zero); break;
    }
    linkFrom(i);
  }
  function bind(canvas: HTMLCanvasElement,i: number) {
    let pointer: number | null = null, x = 0, y = 0;
    canvas.onpointerdown = e => {
      if (e.button !== 0 || pointer !== null) return;
      pointer = e.pointerId;
      canvas.setPointerCapture(pointer);
      x = e.clientX; y = e.clientY;
    };
    canvas.onpointermove = e => {
      if (e.pointerId !== pointer) return;
      panels[i].yaw += (e.clientX-x)*.012;
      panels[i].pitch += (e.clientY-y)*.012;
      x = e.clientX; y = e.clientY;
      linkFrom(i);
    };
    canvas.onlostpointercapture = () => { pointer = null; };
    const keys: Record<string,string> = {ArrowLeft:"Left",ArrowRight:"Right",ArrowUp:"Up",ArrowDown:"Down",
      "+":"Zoom in","=":"Zoom in","-":"Zoom out",Home:"Reset"};
    canvas.onkeydown = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || !keys[e.key]) return;
      e.preventDefault();
      action(i,keys[e.key]);
    };
  }
  function savePair() {
    const url = new URL(location.href);
    url.searchParams.set("left", panels[0].id);
    url.searchParams.set("right", panels[1].id);
    history.replaceState(history.state,"",url);
  }
  root.querySelector<HTMLElement>(".presets")!.hidden = false;
  root.querySelectorAll<HTMLButtonElement>("[data-pair]").forEach(button => {
    button.onclick = () => {
      const ids = button.dataset.pair!.split(",");
      sections.forEach((section,i) => {
        section.querySelector("select")!.value = ids[i];
        load(i);
        Object.assign(panels[i],zero);
      });
      sync.checked = true;
      overlay = false;
      layout();
      savePair();
    };
  });
  const query = new URLSearchParams(location.search);
  sections.forEach((section,i) => {
    const id = query.get(i === 0 ? "left" : "right")?.toUpperCase();
    if (id && structures.some(s => s.id === id)) section.querySelector("select")!.value = id;
    load(i);
    section.querySelector("select")!.onchange = () => {
      load(i);
      layout();
      savePair();
    };
    section.querySelectorAll<HTMLButtonElement>("button").forEach(b => b.onclick = () => action(i,b.dataset.action!));
    bind(canvases[i],i);
    section.querySelector("svg")!.remove();
    section.querySelector<HTMLElement>(".chooser")!.hidden = false;
  });
  bind(combined,0);
  sync.onchange = () => {
    linkFrom(0);
    layout();
  };
  toggle.onclick = () => { overlay = !overlay; layout(); };
  root.querySelector<HTMLButtonElement>("#reset")!.onclick = () => {
    panels.forEach(p => Object.assign(p,zero));
    redraw();
  };
  root.querySelector<HTMLElement>(".bar")!.hidden = false;
  layout();
}
