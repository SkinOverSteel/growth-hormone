export function mountTimeline(root:HTMLElement) {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-filter]"));
  const events = Array.from(root.querySelectorAll<HTMLElement>("[data-topic]"));
  const years = root.querySelectorAll<HTMLAnchorElement>("[data-year]");
  const status = root.querySelector("output")!;

  function render() {
    const url = new URL(location.href);
    const requested = url.searchParams.get("topic");
    const target = events.find(event=>"#"+event.id===url.hash);
    // A direct milestone link must remain visible even with a stale filter.
    const current = buttons.some(b=>b.dataset.filter===requested) &&
      (!target || target.dataset.topic===requested) ? requested : "all";
    if (requested && current==="all") {
      url.searchParams.delete("topic");
      history.replaceState(history.state,"",url);
    }
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===current)));
    let count = 0;
    events.forEach((event,i)=>{
      const hide = current!=="all" && event.dataset.topic!==current;
      event.hidden = hide;
      years[i].hidden = hide;
      if (!hide) count++;
    });
    status.value = count+" milestones";
  }

  for(const button of buttons) {
    button.onclick = ()=>{
      const url = new URL(location.href);
      url.hash = "";
      const topic = button.dataset.filter!;
      if(topic==="all") url.searchParams.delete("topic");
      else url.searchParams.set("topic",topic);
      if(url.href!==location.href) history.pushState(null,"",url);
      render();
    };
  }
  window.addEventListener("popstate",render);
  window.addEventListener("hashchange",render);
  render();
  root.querySelector<HTMLElement>(".filters")!.hidden = false;
}
