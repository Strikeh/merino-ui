/** A sentence ends at its mark once white space follows, at a full-width mark, or at a line break. */
const END = /[.!?…]+["'”’)\]]*(?=\s)|[。！？]+|\n/g;

/** Markdown's marks would be read aloud as symbols. */
const spoken = (part: string): string =>
  part
    .replace(/^\s*(?:#{1,6}|>|[-*+])\s+/, "")
    .replace(/\*\*|__|`/g, "")
    .trim();

/**
 * The sentences of `text` that are finished. While text still arrives the last words may go on, so
 * they are held back until `complete`.
 */
export function finishedSentences(text: string, complete: boolean): string[] {
  const out: string[] = [];
  let start = 0;
  for (const match of text.matchAll(END)) {
    const end = match.index + match[0].length;
    out.push(text.slice(start, end));
    start = end;
  }
  if (complete) out.push(text.slice(start));
  // A list number such as "2." on its own says nothing yet.
  return out.map(spoken).filter((part) => part !== "" && !/^\d+\.$/.test(part));
}
