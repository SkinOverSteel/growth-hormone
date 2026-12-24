export const SITE = "https://growth-hormone.com";
export const DEFAULT_DESCRIPTION =
  "Source-linked reference on human growth hormone and the GH/IGF-1 axis.";
export const OG_IMAGE = `${SITE}/og.png`;

export function canonicalUrl(path: string, search = ""): string {
  const normalized = path === "" ? "/" : path;
  return `${SITE}${normalized}${search}`;
}
