// Only the selected neighborhood is drawn. The complete evidence stays in HTML.
export function position(index:number,count:number) {
  const right = index%2===1;
  const rows = right ? Math.floor(count/2) : Math.ceil(count/2);
  const x = right ? 84 : 16;
  const y = 100*(Math.floor(index/2)+.5)/rows;
  const bend = right ? 71 : 29;
  return { x,y,path:`M50 50 C${bend} 50 ${right?60:40} ${y} ${x} ${y}` };
}

export function mountGraph(root:HTMLElement) {
  const select = root.querySelector("select")!;
  const nodes = new Map(Array.from(select.options,o=>[o.value,o] as const));
  const edges = Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-from]"));
  const stage = root.querySelector<HTMLElement>(".stage")!;
  const hub = stage.querySelector<HTMLAnchorElement>(".hub")!;
  const paths = stage.querySelector("svg")!;
  const branches = stage.querySelector<HTMLElement>(".branches")!;
  const status = root.querySelector("output")!;
  const hint = root.querySelector<HTMLElement>(".hint")!;
  const reset = root.querySelector<HTMLButtonElement>(".reset")!;

  function choose(key:string) {
    const url = new URL(location.href);
    url.hash = "";
    if(key==="gh") url.searchParams.delete("node");
    else url.searchParams.set("node",key);
    if(url.href!==location.href) history.pushState(null,"",url);
    draw();
  }

  function describe(el:HTMLElement,option:HTMLOptionElement) {
    const kind = document.createElement("small");
    kind.textContent = option.dataset.kind!;
    const label = document.createElement("strong");
    label.textContent = option.text;
    el.replaceChildren(kind,label);
  }

  function draw() {
    const requested = new URLSearchParams(location.search).get("node")?.toLowerCase();
    const key = requested && nodes.has(requested) ? requested : "gh";
    const active = nodes.get(key)!;
    select.value = key;
    reset.disabled = key==="gh";
    hub.href = active.dataset.href!;
    describe(hub,active);
    hub.setAttribute("aria-label","Open "+active.text+" reference");
    const visible = edges.filter(edge=>{
      edge.hidden = edge.dataset.from!==key && edge.dataset.to!==key;
      edge.open = false;
      return !edge.hidden;
    });
    const count = visible.length;
    const summary = active.text+" · "+count+(count===1?" connection":" connections");
    status.value = summary;
    hint.textContent = summary;
    paths.replaceChildren();
    branches.replaceChildren();
    stage.style.setProperty("--rows",String(Math.max(3,Math.ceil(count/2))));
    visible.forEach((edge,i)=>{
      const id = (edge.dataset.from===key ? edge.dataset.to : edge.dataset.from)!;
      const neighbor = nodes.get(id)!;
      const {x,y,path} = position(i,count);
      const curve = document.createElementNS("http://www.w3.org/2000/svg","path");
      curve.setAttribute("d",path);
      curve.setAttribute("vector-effect","non-scaling-stroke");
      paths.append(curve);
      const button = document.createElement("button");
      button.type = "button";
      button.style.left = x+"%";
      button.style.top = y+"%";
      describe(button,neighbor);
      const phrase = edge.querySelector("summary")!.textContent!.trim();
      button.setAttribute("aria-label","Explore "+neighbor.text+". "+phrase);
      function highlight(on:boolean) {
        curve.classList.toggle("active",on);
        hint.textContent = on ? phrase : summary;
      }
      button.onfocus = button.onmouseenter = ()=>highlight(true);
      button.onblur = button.onmouseleave = ()=>highlight(false);
      button.onclick = ()=>{
        choose(id);
        select.focus();
      };
      branches.append(button);
    });
  }

  select.onchange = ()=>choose(select.value);
  reset.onclick = ()=>{choose("gh");select.focus();};
  window.addEventListener("popstate",draw);
  draw();
  root.querySelector<HTMLElement>(".interactive")!.hidden = false;
}
