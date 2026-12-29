// The server renders the complete evidence. Only the filter state runs in the browser.
export function readFilters(params:URLSearchParams, topics:string[]) {
  const hormone = params.get("hormone");
  const topic = params.get("topic");
  return {
    hormone:hormone==="gh" || hormone==="igf1" ? hormone : "both",
    topic:topic && topics.includes(topic) ? topic : "all",
  };
}

export function filterUrl(url:URL, hormone:string, topic:string) {
  const next = new URL(url.href);
  next.hash = "";
  if (hormone==="both") next.searchParams.delete("hormone");
  else next.searchParams.set("hormone",hormone);
  if (topic==="all") next.searchParams.delete("topic");
  else next.searchParams.set("topic",topic);
  return next;
}

export function mountAssays(root:HTMLElement) {
  const controls = root.querySelector<HTMLFormElement>("form")!;
  const topics = Array.from(root.querySelectorAll<HTMLElement>("[data-topic]"));
  const status = controls.querySelector("output")!;
  const ids = topics.map(section=>section.dataset.topic!);
  function render() {
    const { hormone, topic } = readFilters(new URLSearchParams(location.search),ids);
    const inputs = controls.querySelectorAll("input");
    inputs.forEach(input=>input.checked = input.value===(input.name==="hormone"?hormone:topic));
    let count = 0;
    topics.forEach(section=>{
      section.hidden = topic!=="all" && section.dataset.topic!==topic;
      section.querySelectorAll<HTMLElement>("[data-hormone]").forEach(column=>{
        column.hidden = hormone!=="both" && column.dataset.hormone!==hormone;
        if (!section.hidden && !column.hidden) count+=column.querySelectorAll("[data-claim]").length;
      });
    });
    status.value = count+(count===1?" claim":" claims");
    controls.querySelector("button")!.disabled = hormone==="both" && topic==="all";
  }
  function apply(hormone:string,topic:string) {
    history.pushState(null,"",filterUrl(new URL(location.href),hormone,topic));
    render();
  }
  controls.onchange = ()=>{
    const data = new FormData(controls);
    apply(String(data.get("hormone")),String(data.get("topic")));
  };
  controls.onsubmit = event=>{
    event.preventDefault();
    apply("both","all");
    controls.querySelector("input")!.focus();
  };
  window.addEventListener("popstate",render);
  render();
  controls.hidden = false;
}
