export const SITE = "https://growth-hormone.com";
export const DEFAULT_DESCRIPTION =
  "Source-linked reference on human growth hormone and the GH/IGF-1 axis.";
export const OG_IMAGE = `${SITE}/og.png`;
export const OG_IMAGE_MOLECULE = `${SITE}/og-molecule.png`;
export const OG_IMAGE_PRODUCTS = `${SITE}/og-products.png`;
export const DATA_LICENSE = "https://creativecommons.org/licenses/by/4.0/";

export function canonicalUrl(path: string, search = ""): string {
  const normalized = path === "" ? "/" : path;
  return `${SITE}${normalized}${search}`;
}

export function jsonLdGraph(
  nodes: Record<string, unknown> | Record<string, unknown>[],
): Record<string, unknown> {
  const list = Array.isArray(nodes) ? nodes : [nodes];
  if (list.length === 1) return list[0]!;
  return {
    "@context": "https://schema.org",
    "@graph": list.map((node) => {
      const { "@context": _context, ...rest } = node;
      return rest;
    }),
  };
}

export function medicalWebPageLd(opts: {
  name: string;
  description: string;
  path: string;
  lastReviewed?: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: opts.name,
    description: opts.description,
    url: canonicalUrl(opts.path),
    about: "Human growth hormone",
    isPartOf: { "@type": "WebSite", name: "growth-hormone", url: SITE },
    ...(opts.lastReviewed ? { lastReviewed: opts.lastReviewed } : {}),
  };
}

export function datasetLd(opts: {
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: opts.name,
    description: opts.description,
    url: canonicalUrl(opts.path),
    license: DATA_LICENSE,
    creator: { "@type": "Organization", name: "growth-hormone", url: SITE },
  };
}
