export interface NavLink {
  href: string;
  label: string;
}

export interface NavGroup {
  id: string;
  label: string;
  links: NavLink[];
}

/** Header links. The footer lists every section through NAV_GROUPS. */
export const PRIMARY_LINKS: NavLink[] = [
  { href: "/discover", label: "Discover" },
  { href: "/products", label: "Products" },
  { href: "/claims", label: "Claims" },
  { href: "/trials", label: "Trials" },
  { href: "/archive", label: "Archive" },
  { href: "/calculators", label: "Calculators" },
];

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "reference",
    label: "Reference",
    links: [
      { href: "/products", label: "Products" },
      { href: "/claims", label: "Claims" },
      { href: "/sources", label: "Sources" },
      { href: "/archive", label: "Archive" },
      { href: "/updates", label: "Updates" },
    ],
  },
  {
    id: "science",
    label: "Science",
    links: [
      { href: "/discover", label: "Discovery hub" },
      { href: "/glossary", label: "Glossary" },
      { href: "/molecule", label: "Molecule" },
      { href: "/axis", label: "GH/IGF-1 axis" },
      { href: "/assays", label: "Assays" },
      { href: "/trials", label: "Trials" },
    ],
  },
  {
    id: "guides",
    label: "Guides",
    links: [
      { href: "/adult-treatment", label: "Adult treatment" },
      { href: "/childhood-treatment", label: "Childhood treatment" },
      { href: "/without-diagnosis", label: "Without a diagnosis" },
      { href: "/sexual-health", label: "Sexual health" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    links: [{ href: "/calculators", label: "Calculators" }],
  },
];

export const UTILITY_LINKS: NavLink[] = [
  { href: "/methodology", label: "Methodology" },
  { href: "/privacy", label: "Privacy" },
  { href: "/#disclaimer", label: "Disclaimer" },
];

export function isCurrentPath(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  if (href.startsWith("/#")) return false;
  return path === href || path.startsWith(`${href}/`);
}
