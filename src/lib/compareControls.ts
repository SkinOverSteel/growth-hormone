import { compare, canOverlay, type Panel } from "./compareStructures";
import { isIgf, igfBonds, structures } from "./structureRecords";
import { beginFrame, bindControls, drawSegment, homeCamera, moveCamera } from "./viewerControls";

const MAX_ZOOM = 4;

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
  function draw() {
    frame = 0;
    const paths = compare(panels[0],panels[1]);
    const layers = paths.map((path,i) => path.map(segment => ({...segment,i})));
    const frames = overlay ? [layers.flat().sort((a,b) => a.depth-b.depth)] : layers;
    frames.forEach((segments,index) => {
      const ctx = (overlay ? combined : canvases[index]).getContext("2d")!;
      beginFrame(ctx);
      const rings = new Map<string,{x:number,y:number}>();
      for (const segment of segments) {
        const {a,b,i} = segment;
        const panel = panels[i];
        const model = structures.find(s => s.id === panel.id)!;
        const width = (segments.length > 300 ? 5 : 8)*Math.sqrt(panel.zoom);
        const color = colors[i][model.chains.findIndex(([chain]) => chain === a.chain)];
        drawSegment(ctx,segment,color,width,[.8,.19]);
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
    const camera = panels[i] ?? homeCamera;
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
    if (moveCamera(panels[i],key,MAX_ZOOM)) linkFrom(i);
  }
  function bind(canvas: HTMLCanvasElement,i: number) {
    bindControls(canvas,{
      camera: () => panels[i],
      onAction: key => action(i,key),
      onDrag: () => linkFrom(i),
    });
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
        Object.assign(panels[i],homeCamera);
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
    panels.forEach(p => Object.assign(p,homeCamera));
    redraw();
  };
  root.querySelector<HTMLElement>(".bar")!.hidden = false;
  layout();
}
