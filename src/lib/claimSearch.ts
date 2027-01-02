import { normalize } from "./search";

const abbreviate = (text: string) => text.replace(/\b(human )?growth hormone\b|\bhgh\b/g, "gh");

/** Words a claim can be found by. "GH" and "growth hormone" are interchangeable. */
export function claimWords(text: string): string[] {
  const plain = normalize(text);
  return [...new Set(`${plain} ${abbreviate(plain)}`.split(" "))];
}

/** True when every typed term starts a word in the claim. An empty query matches. */
export function matchesClaim(words: string[], query: string): boolean {
  const terms = abbreviate(normalize(query)).split(" ").filter(Boolean);
  return terms.every((term) => words.some((word) => word.startsWith(term)));
}
