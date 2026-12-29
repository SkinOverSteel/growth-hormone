import { structures } from "./structureRecords";
import { view, coordinates } from "./structureView";

export function mountViewer(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const select = root.querySelector("select")!;
  const chains = root.querySelector<HTMLElement>("#chains")!;
  const contacts = root.querySelector<HTMLInputElement>("#contacts")!;
  const output = root.querySelector("output")!;
  const stage = getComputedStyle(canvas.parentElement!);
  const colors = ["--hormone","--first","--second"].map(v => stage.getPropertyValue(v).trim());
  const requested = new URLSearchParams(location.search).get("entry")?.toUpperCase();
  let model: typeof structures[number] = structures.find(s => s.id === requested) ?? structures[0];
  let yaw = 0, pitch = 0, zoom = 1;
  let visible: string[] = [];
  let frame = 0;
  function draw() {
    frame = 0;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,500,500);
    ctx.lineCap = "round";
    const segments = view(model.id,visible,yaw,pitch,zoom);
    const palette = new Map<string,string>(model.chains.map(([chain],i) => [chain, colors[i]]));
    const width = (segments.length > 300 ? 6 : 9) * Math.sqrt(zoom);
    for (const {a,b,depth} of segments) {
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.lineWidth = width+2;
      ctx.strokeStyle = "#10242c";
      ctx.stroke();
      ctx.lineWidth = width;
      ctx.globalAlpha = .78 + depth*.21;
      ctx.strokeStyle = palette.get(a.chain)!;
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (contacts.checked && !contacts.disabled) {
        for (const point of [a,b]) {
          if (!point.contact) continue;
          ctx.beginPath();
          ctx.arc(point.x,point.y,width*.83,0,2*Math.PI);
          ctx.fillStyle = "#ffad40";
          ctx.fill();
        }
      }
    }
  }
  function redraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function update() {
    const inputs = [...chains.querySelectorAll("input")];
    visible = inputs.filter(i => i.checked).map(i => i.value);
    for (const input of inputs) input.disabled = input.checked && visible.length === 1;
    contacts.disabled = model.id !== "3HHR" || !visible.includes("A") || visible.length < 2;
    const rows = coordinates[model.id].filter(r => visible.includes(r[0]));
    const hits = rows.filter(r => [...r[5]].some(p => visible.includes(p))).length;
    output.textContent = model.id + " · " + rows.length + " alpha carbons" +
      (contacts.checked && !contacts.disabled ? " · " + hits + " interface residues" : "");
    redraw();
  }
  function reset() {
    yaw = 0; pitch = 0; zoom = 1;
    contacts.checked = false;
    for (const input of chains.querySelectorAll("input")) input.checked = true;
    update();
  }
  function choose() {
    select.value = model.id;
    root.querySelector("#method")!.textContent = model.method;
    root.querySelector("#stamp")!.textContent = model.id;
    root.querySelector("#record")!.setAttribute("href", "#" + model.id);
    root.querySelector<HTMLElement>("#interface")!.hidden = model.id !== "3HHR";
    chains.replaceChildren();
    model.chains.forEach(([id,name],i) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = id;
      const key = document.createElement("i");
      key.style.background = colors[i];
      label.append(input,key,id + " · " + name);
      chains.append(label);
    });
    canvas.setAttribute("aria-label", model.name + ". Rotate with the arrow keys.");
    reset();
  }
  select.onchange = () => {
    model = structures.find(s => s.id === select.value)!;
    choose();
    const url = new URL(location.href);
    url.searchParams.set("entry", model.id);
    url.hash = "";
    history.replaceState(history.state,"",url);
  };
  chains.onchange = contacts.onchange = update;
  function action(name: string) {
    switch(name) {
      case "Left": yaw -= .2; break;
      case "Right": yaw += .2; break;
      case "Up": pitch += .2; break;
      case "Down": pitch -= .2; break;
      case "Zoom in": zoom = Math.min(3,zoom*1.2); break;
      case "Zoom out": zoom = Math.max(.6,zoom/1.2); break;
      case "Reset": reset(); return;
      default: return;
    }
    redraw();
  }
  for (const button of root.querySelectorAll("button")) button.onclick = () => action(button.dataset.action!);
  const keys = new Map(Object.entries({ArrowLeft:"Left",ArrowRight:"Right",ArrowUp:"Up",ArrowDown:"Down",
    "+":"Zoom in","=":"Zoom in","-":"Zoom out",Home:"Reset"}));
  canvas.onkeydown = event => {
    const name = keys.get(event.key);
    if (!name || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    action(name);
  };
  let drag: {id:number,x:number,y:number} | undefined;
  canvas.onpointerdown = event => {
    if (drag || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY};
  };
  canvas.onpointermove = event => {
    if (!drag || drag.id !== event.pointerId) return;
    yaw += (event.clientX - drag.x) * .012;
    pitch += (event.clientY - drag.y) * .012;
    drag.x = event.clientX; drag.y = event.clientY;
    redraw();
  };
  canvas.onlostpointercapture = () => { drag = undefined; };
  choose();
  root.querySelector("svg")!.remove();
  canvas.hidden = false;
  root.querySelector<HTMLElement>(".controls")!.hidden = false;
}
