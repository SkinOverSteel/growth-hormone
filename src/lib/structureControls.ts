import { residueInfo, positions, pick, type Point } from "./residueEvidence";
import { residueLink } from "./fold";
import { hasReceptor, structures } from "./structureRecords";
import { view, coordinates } from "./structureView";

export function mountViewer(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const select = root.querySelector<HTMLSelectElement>("#entry")!;
  const chains = root.querySelector<HTMLElement>("#chains")!;
  const contacts = root.querySelector<HTMLInputElement>("#contacts")!;
  const output = root.querySelector("output")!;
  const stage = getComputedStyle(canvas.parentElement!);
  const colors = ["--hormone","--first","--second"].map(v => stage.getPropertyValue(v).trim());
  const requested = new URLSearchParams(location.search).get("entry")?.toUpperCase();
  let model: typeof structures[number] = structures.find(s => s.id === requested) ?? structures[0];
  let yaw = 0, pitch = 0, zoom = 1;
  let visible: string[] = [];
  let selected = "";
  let points: Point[] = [];
  const chainMenu = root.querySelector<HTMLSelectElement>("#inspect-chain")!;
  const residues = root.querySelector<HTMLSelectElement>("#residue")!;
  const selection = root.querySelector<HTMLElement>("#selection")!;
  const partners = root.querySelector<HTMLElement>("#partners")!;
  const positionLink = root.querySelector<HTMLAnchorElement>("#position-link")!;
  const sequenceLink = root.querySelector<HTMLAnchorElement>("#sequence-link")!;
  const sourceLink = root.querySelector<HTMLAnchorElement>("#source-link")!;
  let frame = 0;
  function draw() {
    frame = 0;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,500,500);
    ctx.lineCap = "round";
    const segments = view(model.id,visible,yaw,pitch,zoom);
    points = segments.flatMap(s => [s.a,s.b]);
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
    const marker = points.find(p => p.chain+p.number === selected);
    if (marker) {
      ctx.beginPath();
      ctx.arc(marker.x,marker.y,10,0,2*Math.PI);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#10242c";
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }
  }
  function redraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function inspect(key: string, share = true) {
    const info = residueInfo(model.id,key);
    if (!info) return;
    const changedChain = selected[0] !== info.chain;
    selected = key;
    chainMenu.value = info.chain;
    if (changedChain) {
      residues.replaceChildren(...positions(model.id,info.chain).map(r =>
        new Option(r.number + " · " + r.name + (r.resolved ? "" : " (gap)"),r.key)));
    }
    residues.value = key;
    const bits = [info.name + " · " + (info.receptor ? "Author position " : "Mature position ") + info.number];
    if (info.location) bits.push("Precursor " + info.location.precursor, "3HHR reference: " + info.location.annotation);
    if (info.reference) bits.push((model.id === "1A22" ? "Engineered substitution" : "Deposited sequence conflict") + " · GH reference " + info.reference);
    if (!info.resolved) bits.push("No deposited coordinate. This position is absent from the trace.");
    else if (hasReceptor(model.id) && !info.contacts.length) bits.push("No opposing chain within 4.5 Å");
    selection.textContent = bits.join(" · ");
    partners.replaceChildren();
    function link(target: string) {
      const other = residueInfo(model.id,target)!;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = target + " " + other.name;
      button.onclick = () => {
        const input = [...chains.querySelectorAll("input")].find(i => i.value === other.chain)!;
        input.checked = true;
        inspect(target);
        update();
        residues.focus({preventScroll:true});
      };
      partners.append(button);
    }
    if (info.partner) {
      partners.append("Disulfide partner");
      link(info.partner);
    }
    if (info.contacts.length) {
      partners.append("Contacts within 4.5 Å");
      info.contacts.forEach(link);
    }
    sourceLink.href = "/sources/rcsb-" + model.id.toLowerCase();
    sourceLink.textContent = model.id + " record";
    sequenceLink.textContent = info.reference ? "Reference GH sequence" : "GH sequence";
    sequenceLink.hidden = !info.gh;
    if (info.gh) sequenceLink.href = residueLink(info.number,true);
    const url = new URL(location.href);
    url.searchParams.set("entry",model.id);
    url.searchParams.set("chain",info.chain);
    url.searchParams.set("residue",String(info.number));
    url.hash = "";
    positionLink.href = url.href;
    if (share) history.replaceState(history.state,"",url);
    redraw();
  }
  residues.onchange = () => inspect(residues.value);
  chainMenu.onchange = () => inspect(positions(model.id,chainMenu.value)[0].key);
  function update() {
    const inputs = [...chains.querySelectorAll("input")];
    visible = inputs.filter(i => i.checked).map(i => i.value);
    for (const input of inputs) input.disabled = input.checked && visible.length === 1;
    for (const item of chainMenu.options) item.disabled = !visible.includes(item.value);
    if (selected && !visible.includes(selected[0])) inspect(positions(model.id,visible[0])[0].key);
    contacts.disabled = !hasReceptor(model.id) || !visible.includes("A") || visible.length < 2;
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
  function choose(initial = false) {
    selected = "";
    chainMenu.replaceChildren(...model.chains.map(([id,label]) => new Option(id + " · " + label,id)));
    select.value = model.id;
    root.querySelector("#method")!.textContent = model.method;
    root.querySelector("#context")!.textContent = model.note;
    root.querySelector("#stamp")!.textContent = model.id;
    root.querySelector("#record")!.setAttribute("href", "#" + model.id);
    root.querySelector<HTMLElement>("#interface")!.hidden = !hasReceptor(model.id);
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
    const params = new URLSearchParams(location.search);
    const key = (params.get("chain") ?? "") + (params.get("residue") ?? "");
    const useRequest = initial && requested === model.id && residueInfo(model.id,key);
    inspect(useRequest ? key : { "3HHR":"A53", "1GZR":"B6", "1IGL":"A9", "1HGU":"A53", "1A22":"A120", "2GF1":"A6" }[model.id], !initial);
  }
  select.onchange = () => {
    model = structures.find(s => s.id === select.value)!;
    choose();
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
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-action]")) button.onclick = () => action(button.dataset.action!);
  const keys = new Map(Object.entries({ArrowLeft:"Left",ArrowRight:"Right",ArrowUp:"Up",ArrowDown:"Down",
    "+":"Zoom in","=":"Zoom in","-":"Zoom out",Home:"Reset"}));
  canvas.onkeydown = event => {
    const name = keys.get(event.key);
    if (!name || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    action(name);
  };
  let drag: {id:number,x:number,y:number} | undefined;
  let moved = false;
  canvas.onpointerdown = event => {
    if (drag || event.button !== 0) return;
    moved = false;
    canvas.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY};
  };
  canvas.onpointermove = event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!moved && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) < 4) return;
    moved = true;
    yaw += (event.clientX - drag.x) * .012;
    pitch += (event.clientY - drag.y) * .012;
    drag.x = event.clientX; drag.y = event.clientY;
    redraw();
  };
  canvas.onpointerup = event => {
    if (!drag || drag.id !== event.pointerId || moved) return;
    const rect = canvas.getBoundingClientRect();
    const scale = 500 / rect.width;
    const key = pick(points,(event.clientX-rect.left)*scale,(event.clientY-rect.top)*scale,14*scale);
    if (key && visible.includes(key[0])) inspect(key);
  };
  canvas.onlostpointercapture = () => { drag = undefined; };
  choose(true);
  root.querySelector<HTMLElement>(".inspect")!.hidden = false;
  root.querySelector("svg")!.remove();
  canvas.hidden = false;
  root.querySelector<HTMLElement>(".controls")!.hidden = false;
}
