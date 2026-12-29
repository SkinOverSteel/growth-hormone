import { molecularPages } from "./molecularPages";
import { axisTitle } from "./axis";
import { canonicalUrl } from "./seo";
import type { Claim } from "../types/data";

export const axisPage = {
  url: "/axis",
  title: axisTitle,
  text: "Explore GH pulses, tissue responses, circulating IGF-1 and negative feedback.",
};

const pages = [...molecularPages, axisPage];

const sections = [
  ["Structure and sequence", ["/molecule/structures", "/molecule/compare", "/molecule/contacts", "/molecule/ensemble", "/molecule/provenance", "/molecule/variants", "/molecule/plate"]],
  ["Recombinant forms", ["/molecule/191-vs-192", "/molecule/products"]],
  ["Signaling and transport", ["/molecule/graph", "/axis", "/molecule/pulsatility", "/molecule/receptor", "/molecule/ghbp", "/molecule/signaling", "/molecule/igf-1-vs-igf-2", "/molecule/igfbp"]],
] as const;

export const atlasSections = sections.map(([title, paths]) => ({
  title,
  entries: paths.map(url => {
    const page = pages.find(p => p.url === url);
    if (!page) throw new Error(`Missing atlas page: ${url}`);
    return page;
  }),
}));

export const atlasEntries = atlasSections.flatMap(section => section.entries);

export function atlasNeighbors(path: string) {
  const index = atlasEntries.findIndex(page => page.url === path);
  if (index < 0) throw new Error(`Unknown atlas route: ${path}`);
  return { previous: atlasEntries[index - 1], next: atlasEntries[index + 1] };
}

export const atlasList = {
  "@type": "ItemList",
  name: "Molecular atlas directory",
  numberOfItems: atlasEntries.length,
  itemListElement: atlasEntries.map((page, i) => ({
    "@type": "ListItem", position: i + 1, name: page.title, url: canonicalUrl(page.url),
  })),
};

const topics = [
  ["GH structure and variants", /^gh1-/],
  ["Experimental structures", /^structure-/],
  ["Endocrine axis", /^axis-/],
  ["GH pulsatility", /^pulse-/],
  ["Receptor signaling", /^ghr-/],
  ["Growth hormone binding protein", /^ghbp-/],
  ["IGF-1 and IGF-2", /^igf[12]?-/],
  ["IGF-binding proteins", /^igfbp/],
] as const;

export function evidenceGroups(claims: Claim[]) {
  const groups = topics.map(([title, pattern]) => ({
    title, records: claims.filter(c => pattern.test(c.id)),
  }));
  const other = claims.filter(c => !topics.some(([, pattern]) => pattern.test(c.id)));
  return [...groups, { title: "Other molecular evidence", records: other }]
    .filter(group => group.records.length > 0);
}
