export interface SearchEntry {
  title: string;
  url: string;
  type: string;
  text: string;
  keywords?: string;
}

interface Group {
  label: string;
  items: { title: string; url: string; context: string }[];
}

export function normalize(value: string) {
  return value.toLowerCase()
    .replace(/\b(191|192)[\s-]*aa\b/g, "$1aa")
    .replace(/\b(20|22)[\s-]*kda\b/g, "$1kda")
    .replace(/\b(igf|nct|mk|cjc)[\s-]+(?=\d)/g, "$1").replace(/[^a-z0-9]+/g, " ").trim();
}

// Keep searchable claim limits and raw record identifiers out of the preview.
function context({ type, text, title, url }: SearchEntry) {
  const detail = text.slice(text.indexOf(title) + title.length).trim();
  switch (type) {
    case "Product": return detail;
    case "Source": return detail.split(" accessed ")[0];
    case "Trial": return url.split("/").pop()!.replace("-", "").toUpperCase();
    case "Claim": return detail.split(" ").slice(0, 2).join(" · ").replace("_", "-") + " evidence";
    case "Assays": return "GH and IGF-1 measurement and standards";
    case "Trials": return "Registered growth hormone and IGF-1 studies";
    case "History": return text.includes(' · ') ? `Archive feature · ${text.split(' · ')[0]}` : text;
    default: return text;
  }
}

export function search(entries: SearchEntry[], query: string): Group[] {
  const key = normalize(query);
  if (!key) return [];
  const groups = new Map<string, Group>();
  const seen = new Set<string>();
  const terms = key.split(" ");
  const matches = entries.flatMap(entry => {
    const title = normalize(entry.title);
    const id = normalize(entry.url.split("/").pop()!);
    const words = normalize(`${entry.title} ${entry.type} ${entry.text} ${id} ${entry.keywords ?? ''}`).split(" ");
    if (!terms.every(term => words.some(word => word.startsWith(term)))) return [];
    const molecular = entry.url === "/molecule" || entry.url.startsWith("/molecule/");
    const alias = molecular && /^(hgh|somatrem|protropin|191aa|192aa|20kda|22kda)$/.test(key);
    const score = title === key || id === key ? 5 :
      // Prefer explicit receptor terms over prefix matches such as GHRH.
      molecular && (key === "ghr" || key === "jak2") && words.includes(key) ? 4.5 :
      alias ? 4.5 : title.startsWith(key) ? 4 :
      entry.type === "Product" && normalize(entry.text).includes(key) ? 3 :
      title.includes(key) ? 2 : entry.type === "Trial" ? 1 : 0;
    return [{ entry, score }];
  }).sort((a, b) => b.score - a.score);
  for (const { entry } of matches) {
    const { type, url, title } = entry;
    const label = ["Product", "Claim", "Trial", "Source"].includes(type) ? `${type}s` : "Pages";
    const group: Group = groups.get(label) ?? { label, items: [] };
    const path = url.split(/[?#]/)[0].replace(/(?:\/index\.html|\/|\.html)$/, "");
    if (group.items.length >= 3 || seen.has(path)) continue;
    seen.add(path);
    group.items.push({ title, url, context: context(entry) });
    groups.set(label, group);
  }
  return [...groups.values()];
}
