export function initialPosition(search: string, maximum: number, fallback: number) {
  const values = new URLSearchParams(search).getAll("position");
  if (values.length !== 1 || !/^[1-9]\d{0,2}$/.test(values[0])) return fallback;
  const value = Number(values[0]);
  return value <= maximum ? value : fallback;
}

export function comparisonUrl(path: string, position: number) {
  return `${path}?position=${position}#compare`;
}

export function bindComparison(root: HTMLElement, path: string) {
  const summary = root.querySelector<HTMLElement>("[data-residue-summary]")!;
  const slider = root.querySelector<HTMLInputElement>('input[type="range"]')!;
  const link = root.querySelector<HTMLAnchorElement>("[data-position-link]")!;
  const button = root.querySelector<HTMLButtonElement>("[data-copy-position]")!;
  const status = root.querySelector<HTMLElement>("[data-copy-status]")!;
  button.addEventListener("click", async () => {
    const url = link.href;
    try {
      await navigator.clipboard.writeText(url);
      if (link.href === url) status.textContent = "Link copied";
    } catch {
      link.focus();
      status.textContent = "Use the position link to copy the address.";
    }
  });
  return (position: number, description: string) => {
    summary.textContent = description;
    slider.setAttribute("aria-valuetext", description);
    link.href = comparisonUrl(path, position);
    link.textContent = `Position ${position}`;
    status.textContent = "";
  };
}
