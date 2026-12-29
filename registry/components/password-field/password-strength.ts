import { passwordWords } from "./password-words";

/** A row of the rule list: what the password must hold, and how to tell. */
export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export interface PasswordRuleLabels {
  length?: string;
  case?: string;
  number?: string;
  symbol?: string;
}

export interface CreatePasswordRulesOptions {
  /** Characters the length rule asks for. Defaults to 12. */
  minLength?: number;
  /** Words for each rule, for translation or your own wording. */
  labels?: PasswordRuleLabels;
}

/** Characters are counted as code points, so an emoji or an accented letter counts once. */
function codePoints(value: string): string[] {
  return Array.from(value);
}

const hasUpper = (value: string) => /\p{Lu}/u.test(value);
const hasLower = (value: string) => /\p{Ll}/u.test(value);
const hasNumber = (value: string) => /\p{N}/u.test(value);
// Anything that is neither a letter nor a number is a symbol, a space included.
const hasSymbol = (value: string) => /[^\p{L}\p{N}]/u.test(value);

export function createPasswordRules({
  minLength = 12,
  labels = {},
}: CreatePasswordRulesOptions = {}): PasswordRule[] {
  return [
    {
      id: "length",
      label: labels.length ?? `${minLength} characters or more`,
      test: (value) => codePoints(value).length >= minLength,
    },
    {
      id: "case",
      label: labels.case ?? "Upper and lowercase",
      test: (value) => hasUpper(value) && hasLower(value),
    },
    { id: "number", label: labels.number ?? "A number", test: hasNumber },
    { id: "symbol", label: labels.symbol ?? "A symbol", test: hasSymbol },
  ];
}

/** 12 characters or more, upper and lowercase, a number and a symbol. */
export const defaultPasswordRules: readonly PasswordRule[] = createPasswordRules();

export type StrengthLevel = "empty" | "too-short" | "weak" | "fair" | "good" | "strong";
export type CharacterKind = "lowercase" | "capital" | "number" | "symbol";

/**
 * The one step the hint names. The field turns it into words through its messages. The avoid hints
 * name only the pattern, never the characters found: the hint is drawn under a masked field and read
 * aloud, so quoting the password would show part of it.
 */
export type StrengthHint =
  | { kind: "start"; minLength: number }
  | { kind: "more"; count: number }
  | { kind: "avoid-word" }
  | { kind: "avoid-run" }
  | { kind: "avoid-repeat" }
  | { kind: "avoid-context" }
  | { kind: "mix" }
  | { kind: "length"; count: number; next: StrengthLevel }
  /** count: how many of kinds one more must hold to reach next. */
  | { kind: "add"; kinds: CharacterKind[]; count: number; next: StrengthLevel };

export interface StrengthResult {
  /** 0 for empty and too short, then 1 Weak, 2 Fair, 3 Good, 4 Strong. */
  score: 0 | 1 | 2 | 3 | 4;
  level: StrengthLevel;
  /** The next step, or null at Strong. */
  hint: StrengthHint | null;
}

export interface EstimateStrengthOptions {
  /** Below this many characters the password reads Too short. Defaults to 12. */
  minLength?: number;
  /** Words this person would be guessed by first, such as their name or the site's; each costs a step. */
  context?: readonly string[];
}

/**
 * Words people choose first. The list is short on purpose: a caller with a real dictionary passes its
 * own checker through the field's score prop.
 */
const commonWords = [
  "password",
  "qwerty",
  "azerty",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
  "monkey",
  "dragon",
  "football",
  "baseball",
  "master",
  "login",
  "princess",
  "sunshine",
  "starwars",
  "whatever",
  "trustno",
  "secret",
];

// Common substitutions, so P@ssw0rd still reads as password.
const lookalikes: Record<string, string> = {
  "@": "a",
  "4": "a",
  "0": "o",
  "3": "e",
  $: "s",
  "1": "i",
};

function normalise(value: string): string {
  return codePoints(value.toLowerCase())
    .map((c) => lookalikes[c] ?? c)
    .join("");
}

/** Four characters whose code points climb or fall by one, such as 1234, abcd or dcba. */
function hasRun(chars: string[]): boolean {
  for (let i = 0; i + 3 < chars.length; i++) {
    const points = chars.slice(i, i + 4).map((c) => c.toLowerCase().codePointAt(0)!);
    const steps = [points[1]! - points[0]!, points[2]! - points[1]!, points[3]! - points[2]!];
    if (steps.every((s) => s === 1) || steps.every((s) => s === -1)) return true;
  }
  return false;
}

/** One character four times in a row, such as aaaa or 1111. */
function hasRepeat(chars: string[]): boolean {
  for (let i = 0; i + 3 < chars.length; i++) {
    if (chars[i] === chars[i + 1] && chars[i] === chars[i + 2] && chars[i] === chars[i + 3])
      return true;
  }
  return false;
}

const levels: StrengthLevel[] = ["too-short", "weak", "fair", "good", "strong"];

function kindsOf(value: string): CharacterKind[] {
  const kinds: CharacterKind[] = [];
  if (hasLower(value)) kinds.push("lowercase");
  if (hasUpper(value)) kinds.push("capital");
  if (hasNumber(value)) kinds.push("number");
  if (hasSymbol(value)) kinds.push("symbol");
  return kinds;
}

/**
 * Scores how hard a password is to guess, apart from the rules it meets. Length counts most, as
 * NIST SP 800-63B advises: one point for reaching minLength, one for three kinds of character, one
 * at minLength + 4, one for all four kinds or minLength + 8. A common word, a run, a repeat or a
 * context word costs one point, never below Weak.
 */
export function estimateStrength(
  value: string,
  { minLength = 12, context = [] }: EstimateStrengthOptions = {},
): StrengthResult {
  const chars = codePoints(value);
  const length = chars.length;
  if (length === 0) return { score: 0, level: "empty", hint: { kind: "start", minLength } };
  if (length < minLength)
    return { score: 0, level: "too-short", hint: { kind: "more", count: minLength - length } };

  const kinds = kindsOf(value);
  let points = 1;
  if (kinds.length >= 3) points += 1;
  if (length >= minLength + 4) points += 1;
  if (kinds.length === 4 || length >= minLength + 8) points += 1;

  const plain = normalise(value);
  const personal = context
    .map((c) => c.trim().toLowerCase())
    .some((c) => codePoints(c).length >= 3 && plain.includes(normalise(c)));
  const avoid: StrengthHint | null = commonWords.some((w) => plain.includes(w))
    ? { kind: "avoid-word" }
    : hasRun(chars)
      ? { kind: "avoid-run" }
      : hasRepeat(chars)
        ? { kind: "avoid-repeat" }
        : personal
          ? { kind: "avoid-context" }
          : null;
  if (avoid) points = Math.max(1, points - 1);

  const score = points as 1 | 2 | 3 | 4;
  const level = levels[score]!;
  if (score === 4) return { score, level, hint: null };
  if (avoid) return { score, level, hint: avoid };
  if (score === 1 && kinds.length < 3) return { score, level, hint: { kind: "mix" } };

  const next = levels[score + 1]!;
  // Length alone earns a point at minLength + 4 and at minLength + 8; name the nearer one if it is
  // still ahead, since more characters is the step that helps most.
  const lengthStep = [minLength + 4, minLength + 8].find((target) => target > length);
  if (lengthStep !== undefined)
    return { score, level, hint: { kind: "length", count: lengthStep - length, next } };
  const missing = (["capital", "number", "symbol", "lowercase"] as const).filter(
    (k) => !kinds.includes(k),
  );
  // Only Good reaches here: it has the length for Strong and needs three kinds in all.
  return { score, level, hint: { kind: "add", kinds: missing, count: 3 - kinds.length, next } };
}

// Letters and digits without the look-alikes 0, O, o, 1, l and I: 24 + 24 + 8 = 56.
const randomAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

/**
 * A uniform whole number below `bound`, from the browser's secure random source. Rejection
 * sampling drops the top of the 32-bit range that would favour small numbers.
 */
function randomBelow(bound: number): number {
  const limit = Math.floor(0x1_0000_0000 / bound) * bound;
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    const drawn = buffer[0]!;
    if (drawn < limit) return drawn % bound;
  }
}

export interface GeneratePasswordOptions {
  /**
   * words: four different words from Merino's 1,024-word list and a number from 10 to 99, such as
   * Maple-Orbit-Canyon-Fern-27 (about 46 bits). random: four groups of four letters and digits
   * without look-alikes, such as mK4q-Tz9x-Lr2w-Hb7e (about 92 bits). Defaults to words.
   */
  style?: "words" | "random";
}

/** A new password from crypto.getRandomValues, never Math.random. */
export function generatePassword({ style = "words" }: GeneratePasswordOptions = {}): string {
  if (style === "random") {
    for (;;) {
      const groups = Array.from({ length: 4 }, () =>
        Array.from({ length: 4 }, () => randomAlphabet[randomBelow(randomAlphabet.length)]).join(
          "",
        ),
      );
      const candidate = groups.join("-");
      if (hasUpper(candidate) && hasLower(candidate) && /\d/.test(candidate)) return candidate;
    }
  }
  const picked: string[] = [];
  while (picked.length < 4) {
    const word = passwordWords[randomBelow(passwordWords.length)]!;
    if (!picked.includes(word)) picked.push(word);
  }
  const words = picked.map((w) => w[0]!.toUpperCase() + w.slice(1));
  return [...words, String(10 + randomBelow(90))].join("-");
}
