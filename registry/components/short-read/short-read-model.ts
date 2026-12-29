/** What the text model needs of one part: its mark, its section and how long it takes to read. */
export interface ReadPart {
  /** 1 to 3 from `data-read`; 4 for a part nobody marked. */
  level: number;
  /** Counts the headings before the part. */
  section: number;
  seconds: number;
}

export interface ReadStop {
  /** Parts fit while their running total stays within this. */
  budget: number;
  /** The time the reader is told. */
  seconds: number;
}

/**
 * Words a minute in silent reading (Brysbaert 2019, table 5). A language missing from the study gets
 * 230, a round number near its middle.
 */
const SPEEDS: Readonly<Record<string, number>> = {
  ar: 181,
  de: 260,
  en: 236,
  es: 278,
  fi: 195,
  fr: 214,
  he: 224,
  it: 285,
  ko: 226,
  nl: 228,
  sv: 218,
  zh: 260,
};

export const PICTURE_SECONDS = 10;

const language = (locale: string): string => locale.toLowerCase().split("-")[0] ?? "";

export const speedFor = (locale: string): number => SPEEDS[language(locale)] ?? 230;

// Chinese, Japanese and Thai put no spaces between words.
const UNSPACED = new Set(["ja", "th", "zh"]);
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

export function countWords(text: string, locale: string): number {
  if (UNSPACED.has(language(locale)) && typeof Intl.Segmenter === "function") {
    const segments = new Intl.Segmenter(locale, { granularity: "word" }).segment(text);
    let words = 0;
    for (const segment of segments) if (segment.isWordLike) words += 1;
    return words;
  }
  return text.split(/\s+/).filter((word) => LETTER_OR_DIGIT.test(word)).length;
}

/**
 * The order parts come in as time grows: all 1s, then the 2s, the 3s and the unmarked parts. Within a
 * mark each section gets its next part in turn, so a short reading still touches every section.
 */
export function readingOrder(parts: readonly ReadPart[]): number[] {
  const taken = new Map<string, number>();
  const turns = parts.map((part) => {
    const key = `${part.level}:${part.section}`;
    const turn = (taken.get(key) ?? 0) + 1;
    taken.set(key, turn);
    return turn;
  });
  return parts
    .map((_, index) => index)
    .sort((a, b) => parts[a]!.level - parts[b]!.level || turns[a]! - turns[b]! || a - b);
}

/**
 * The parts a time holds. Every 1 is in; after them the first part that does not fit ends the list, so
 * more time only ever adds.
 */
export function fitting(
  parts: readonly ReadPart[],
  order: readonly number[],
  budget: number,
): Set<number> {
  const shown = new Set<number>();
  let total = 0;
  for (const index of order) {
    const part = parts[index]!;
    total += part.seconds;
    if (part.level > 1 && total > budget + 0.5) break;
    shown.add(index);
  }
  return shown;
}

/** How far apart the slider's times are, by the length of the whole text. */
export const stepFor = (total: number): number =>
  total <= 120 ? 5 : total <= 300 ? 15 : total <= 900 ? 30 : 60;

/**
 * The slider's stops, lowest first: the 1s alone, then every step that adds a part, then the whole
 * text.
 */
export function readingStops(parts: readonly ReadPart[], order: readonly number[]): ReadStop[] {
  const total = parts.reduce((sum, part) => sum + part.seconds, 0);
  const least = parts.reduce((sum, part) => sum + (part.level === 1 ? part.seconds : 0), 0);
  const whole = { budget: Number.POSITIVE_INFINITY, seconds: Math.ceil(total / 5) * 5 };
  let shown = fitting(parts, order, least).size;
  if (shown === parts.length) return [whole];
  const step = stepFor(total);
  const first = Math.max(step, Math.ceil(least / step) * step);
  const stops: ReadStop[] = [{ budget: least, seconds: Math.min(first, whole.seconds) }];
  for (let seconds = first + step; seconds < total; seconds += step) {
    const size = fitting(parts, order, seconds).size;
    if (size === parts.length) break;
    if (size > shown) stops.push({ budget: seconds, seconds });
    shown = size;
  }
  stops.push(whole);
  return stops;
}

/** The stop for a value: the whole text, or the last stop within that many seconds. */
export function stopFor(stops: readonly ReadStop[], value: number | "all"): number {
  if (value === "all") return stops.length - 1;
  let found = 0;
  stops.forEach((stop, index) => {
    if (stop.seconds <= value) found = index;
  });
  return found;
}
