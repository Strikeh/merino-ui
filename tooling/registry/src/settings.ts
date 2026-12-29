import type { Manifest, ManifestSetting } from "./schema.js";

export type SettingValue = string | number | boolean;

/**
 * How the panel draws a setting. It follows from the prop's name and type, so a manifest never picks
 * a control by hand and two items with the same prop look the same.
 */
export type SettingControl =
  "looks" | "tones" | "side" | "segments" | "select" | "switch" | "number";

export interface SettingOption {
  value: string | number;
  /** What the panel shows. */
  label: string;
  /** What assistive technology and the tooltip say, where the label is an abbreviation. */
  name?: string;
}

export interface SettingCondition {
  prop: string;
  is?: SettingValue;
  not?: SettingValue;
  above?: number;
}

/** A manifest setting with everything its prop says about it. */
export interface Setting {
  prop: string;
  label: string;
  control: SettingControl;
  start: SettingValue;
  /**
   * What the component does when the prop is left out; the code line writes only what differs.
   * Absent where no default is known, so the line always writes the prop.
   */
  omit?: SettingValue;
  part?: string;
  options?: SettingOption[];
  min?: number;
  max?: number;
  /** How far one press moves a number, where that is not 1. */
  step?: number;
  /** One control over several props, so its own name is no prop; the play file writes them. */
  composite?: boolean;
  /** A switch over a prop that is not boolean: the value the prop takes while it is on. */
  on?: string;
  when?: SettingCondition[];
  /** False for playback state, such as open, which a person would not copy into their own code. */
  code: boolean;
}

const SIZE_OPTIONS: Record<string, Pick<SettingOption, "label" | "name">> = {
  sm: { label: "S", name: "Small" },
  md: { label: "M", name: "Medium" },
  lg: { label: "L", name: "Large" },
};
const SIDES = new Set(["top", "right", "bottom", "left"]);
const TONES = new Set(["tone", "laurelTone"]);
/** More choices than this read badly side by side in a 264 px panel. */
const MOST_SEGMENTS = 4;

const sentence = (value: string): string =>
  `${value.charAt(0).toUpperCase()}${value.slice(1)}`.replaceAll("-", " ");

/** The choices of a union such as `"sm" | "md"`; null when the type is anything else. */
export function unionValues(type: string): (string | number)[] | null {
  const parts = type.split("|").map((part) => part.trim());
  if (parts.length < 2 || !parts.every((part) => /^"[^"]*"$|^-?\d+(\.\d+)?$/.test(part)))
    return null;
  return parts.map((part) => (part.startsWith('"') ? part.slice(1, -1) : Number(part)));
}

/** A prop's default as written in code (`"md"`, `false`, `4`); undefined when it is an expression. */
function literal(code: string | undefined): SettingValue | undefined {
  if (code === undefined) return undefined;
  if (code === "true" || code === "false") return code === "true";
  if (/^-?\d+(\.\d+)?$/.test(code)) return Number(code);
  return /^"[^"]*"$/.test(code) ? code.slice(1, -1) : undefined;
}

function controlFor(prop: string, values: (string | number)[]): SettingControl {
  if (prop === "variant" || prop === "look") return "looks";
  if (TONES.has(prop)) return "tones";
  if (values.every((value) => SIDES.has(String(value)))) return "side";
  return values.length > MOST_SEGMENTS ? "select" : "segments";
}

/** The prop's manifest row: its own, or the one written "Part: name" or "Part name" for a part's. */
function propRow(manifest: Pick<Manifest, "props">, setting: ManifestSetting, name: string) {
  return (
    manifest.props.find((row) =>
      [`${setting.part}: ${name}`, `${setting.part} ${name}`].includes(row.name),
    ) ?? manifest.props.find((row) => row.name === name)
  );
}

type SettingsSource = Pick<Manifest, "id" | "props" | "settings">;

/** The panel's settings of one item, and every reason a setting does not match its props. */
export function resolveSettings(manifest: SettingsSource): {
  settings: Setting[];
  errors: string[];
} {
  const settings: Setting[] = [];
  const errors: string[] = [];
  const listed = manifest.settings ?? [];
  const names = new Set(listed.map((setting) => setting.prop));

  for (const entry of listed) {
    const where = `${manifest.id}: setting "${entry.prop}"`;
    const fail = (message: string) => errors.push(`${where} ${message}`);
    if (listed.filter((other) => other.prop === entry.prop).length > 1) fail("is listed twice");
    for (const condition of entry.when ?? [])
      if (!names.has(condition.prop))
        fail(`depends on "${condition.prop}", which is not a setting`);

    let control: SettingControl;
    let options: SettingOption[] | undefined;
    let fallback: SettingValue | undefined;
    let omit: SettingValue | undefined;

    if (entry.madeOf) {
      // One control over several props, such as Icon: it types its own choices, the play file
      // turns them into props.
      for (const name of entry.madeOf)
        if (!propRow(manifest, entry, name)) fail(`is made of "${name}", which is not a prop`);
      if (!entry.options) {
        fail("is made of several props, so it lists its options");
        continue;
      }
      options = entry.options;
      control = controlFor(
        entry.prop,
        options.map((option) => option.value),
      );
      fallback = options[0]?.value;
    } else {
      const row = propRow(manifest, entry, entry.prop);
      if (!row) {
        fail("is not a prop of the item");
        continue;
      }
      if (entry.options) fail("types options; they come from the prop's type");
      omit = literal(row.default);
      const values = unionValues(row.type ?? "");
      if (entry.on !== undefined) {
        control = "switch";
        fallback = false;
        omit = false;
      } else if (row.type === "boolean") {
        control = "switch";
        fallback = omit ?? false;
      } else if (row.type === "number") {
        control = "number";
        if (!entry.range) {
          fail("is a number, so it needs a range");
          continue;
        }
        fallback = omit ?? entry.range[0];
      } else if (values) {
        control = controlFor(entry.prop, values);
        options = values.map((value) => ({
          value,
          ...(entry.prop === "size" && SIZE_OPTIONS[value]
            ? SIZE_OPTIONS[value]
            : { label: typeof value === "string" ? sentence(value) : String(value) }),
        }));
        fallback = omit ?? values[0];
      } else {
        fail(`has type "${row.type ?? "none"}", which no control draws`);
        continue;
      }
    }

    for (const [value, label] of Object.entries(entry.names ?? {})) {
      const option = options?.find((candidate) => String(candidate.value) === value);
      if (!option) fail(`names an option "${value}" the prop does not have`);
      else option.label = label;
    }

    const start = entry.start ?? fallback!;
    // A switch left out is off. A number given no start, such as a count, stands at the bottom of its
    // range for none. Any other prop without a default may be one the component needs.
    if (omit === undefined && control === "switch") omit = false;
    if (omit === undefined && (entry.madeOf || (control === "number" && entry.start === undefined)))
      omit = start;
    const fits = options
      ? options.some((option) => option.value === start)
      : control === "number"
        ? typeof start === "number" && start >= entry.range![0] && start <= entry.range![1]
        : typeof start === "boolean";
    if (!fits) fail(`starts at ${JSON.stringify(start)}, which is not one of its values`);

    settings.push({
      prop: entry.prop,
      label: entry.label,
      control,
      start,
      ...(omit === undefined ? {} : { omit }),
      code: entry.code ?? true,
      ...(entry.part ? { part: entry.part } : {}),
      ...(options ? { options } : {}),
      ...(entry.range ? { min: entry.range[0], max: entry.range[1] } : {}),
      ...(entry.step === undefined ? {} : { step: entry.step }),
      ...(entry.madeOf ? { composite: true } : {}),
      ...(entry.on !== undefined ? { on: entry.on } : {}),
      ...(entry.when ? { when: entry.when } : {}),
    });
  }
  return { settings, errors };
}
