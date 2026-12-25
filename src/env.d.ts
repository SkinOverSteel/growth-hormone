/// <reference path="../.astro/types.d.ts" />

declare module "/pagefind/pagefind.js" {
  const pagefind: {
    debouncedSearch: (query: string) => Promise<{
      results: {
        data: () => Promise<{
          url: string;
          excerpt: string;
          meta: { title?: string; type?: string };
        }>;
      }[];
    } | null>;
  };
  export = pagefind;
}
