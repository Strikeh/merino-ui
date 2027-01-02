import { z } from "zod";

export const tiers = ["free", "pro"] as const;
export const kinds = ["foundation", "component", "block", "screen", "template", "motion"] as const;
export type Tier = (typeof tiers)[number];
export type Kind = (typeof kinds)[number];

/** Folder under registry/ that holds each kind. */
export const kindFolders: Record<Kind, string> = {
  foundation: "foundation",
  component: "components",
  block: "blocks",
  screen: "screens",
  template: "templates",
  motion: "motion",
};

/** shadcn registry item type used for an item's files unless a file says otherwise. */
export const kindRegistryTypes: Record<Kind, string> = {
  foundation: "registry:style",
  component: "registry:ui",
  block: "registry:block",
  // Not registry:page: shadcn installs a page only to a framework route path and silently skips one whose
  // target is components/merino-ui/..., so a screen installed as a page never reached the project.
  screen: "registry:block",
  template: "registry:block",
  motion: "registry:ui",
};

/** What a visitor may be building; `/items?for=<value>` lists the items made for it. */
export const products = [
  "ai-product",
  "online-shop",
  "admin-panel",
  "team-planner",
  "marketing-site",
] as const;
export type Product = (typeof products)[number];

/** The kinds that name their products. */
export const PRODUCT_KINDS: readonly Kind[] = ["component", "block", "screen"];

export const fileTypes = [
  "registry:ui",
  "registry:block",
  "registry:page",
  "registry:lib",
  "registry:hook",
  "registry:file",
  "registry:style",
] as const;

const kebab = z.string().regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, "lowercase kebab-case");
const text = z.string().trim().min(1);
const textList = z.array(text);

/**
 * Most examples an item of each kind lists; the check asks for two or more on every item that is not
 * foundation. A component gets room for six because buyers compare its variants side by side; a block
 * or screen is a whole composition, so four stay enough.
 */
export const MAX_EXAMPLES: Readonly<Record<Kind, number>> = {
  foundation: 4,
  component: 6,
  block: 4,
  screen: 4,
  template: 4,
  motion: 4,
};
const MOST_EXAMPLES = Math.max(...Object.values(MAX_EXAMPLES));
/** Most related items an item lists. */
export const MAX_RELATED = 3;

/** No line break of any kind; a regex, so the generated JSON schema states the same rule as the build. */
const ONE_LINE = /^[^\n\r\v\f\u0085\u2028\u2029]*$/;

const exampleSchema = z.strictObject({
  title: text.max(60),
  /** One line: it is printed under the title in the docs, markdown and llms.txt. */
  // Every rule runs on the raw input, before trimming, so the build and the generated editor schema
  // give the same answer for a padded, blank or line-broken note.
  note: z.string().regex(ONE_LINE, "one line").regex(/\S/, "not blank").max(160).trim(),
  /**
   * A demo file in the item folder (not shipped), written like the usage file: it imports the item by
   * relative path and exports a component named `Example`.
   */
  demo: z
    .string()
    .regex(/^[^/\\.][^\\/]*\.example\.tsx$/, "file in the item folder, named <name>.example.tsx"),
});

const fileSchema = z.strictObject({
  /** Path relative to the item's folder. */
  path: z
    .string()
    .regex(/^[^/\\.][^\\]*$/, "relative path inside the item folder, no leading dot or slash"),
  type: z.enum(fileTypes).optional(),
  /**
   * Where the file lands in the consumer's project. Defaults to `components/merino-ui/<path>`, which
   * shadcn places under the project's src folder when it has one.
   */
  target: z.string().optional(),
  /**
   * Read the content from this path (relative to the item folder) instead of from `path`. Lets an
   * item ship code that lives in a workspace package; it must stay inside this repository.
   */
  source: z.string().optional(),
});

/** How the motion gallery groups recipes: its chips are these, with counts read from the registry. */
export const motionGroups = ["enter-exit", "feedback", "swap", "layout", "screen"] as const;

export const timelinePhases = ["enter", "exit", "change", "loop"] as const;

const motionToken = z
  .string()
  .regex(/^--merino-[a-z0-9-]+$/, "a foundation token such as --merino-dur-base");

const timelineRowSchema = z.strictObject({
  property: z.string().regex(/^[a-z-]+$/, "a CSS property such as opacity"),
  token: motionToken,
  phase: z.enum(timelinePhases),
  /** The bar lasts the token's duration times this; a loop that runs four steps says 4. */
  factor: z.number().positive().optional(),
  /** The bar starts after this token's duration times delayFactor (a stagger step or a sequenced stroke). */
  delayToken: motionToken.optional(),
  delayFactor: z.number().positive().optional(),
});

export type TimelineRow = z.infer<typeof timelineRowSchema>;

const settingValue = z.union([text, z.number(), z.boolean()]);

const settingSchema = z.strictObject({
  /** A prop of `props`, or the name of a control over several of them (`madeOf`). */
  prop: text,
  /** Plain words, shown beside the control. */
  label: text.max(24),
  /** The part that takes the prop, such as DialogContent; left out for the item's root. */
  part: z
    .string()
    .regex(/^[A-Z][A-Za-z]*$/, "a component name")
    .optional(),
  /** Where the preview starts; left out, the prop's default. */
  start: settingValue.optional(),
  /** Lowest and highest value of a number. */
  range: z.tuple([z.number(), z.number()]).optional(),
  /** How far one press moves a number; left out, 1. */
  step: z.number().positive().optional(),
  /** A plainer label per option, keyed by the option's value. */
  names: z.record(z.string(), text).optional(),
  /** Shows a prop that is not boolean as a switch; on, the prop takes this value. */
  on: text.optional(),
  /** The props one composite control stands for, such as iconOnly for Icon. */
  madeOf: z.array(text).min(1).optional(),
  /** Choices of a composite control only; every other option comes from the prop's type. */
  options: z
    .array(z.strictObject({ value: text, label: text, name: text.optional() }))
    .min(2)
    .optional(),
  /** Shows the row only while every condition holds. */
  when: z
    .array(
      z.strictObject({
        prop: text,
        is: settingValue.optional(),
        not: settingValue.optional(),
        above: z.number().optional(),
      }),
    )
    .optional(),
  /** False keeps the setting out of the code line, such as open. */
  code: z.boolean().optional(),
});

/**
 * Artwork that belongs to someone else and must keep its owner's colours, such as a store's badge.
 * Whoever installs the item takes on the owners' rules, so an item that ships such artwork also names
 * those rules and where they are published; the docs print them.
 */
const artworkSchema = z.strictObject({
  /** The item's data files exempt from colour checks so they can keep the artwork's colours. */
  files: z.array(z.string().regex(/^[^/\\.][^\\]*\.ts$/, "a .ts data file of the item")).min(1),
  /** One or two sentences above the rules. */
  note: text,
  owners: z
    .array(
      z.strictObject({
        /** What the owner calls the artwork, such as "App Store badge". */
        name: text,
        /** Where the owner publishes the rules. */
        url: z.url({ protocol: /^https$/ }),
        rules: textList.min(1),
      }),
    )
    .min(1),
});

/** The manifest's fields without the rules that tie one field to another; `pick` needs a schema with no refinement. */
export const manifestFields = z.strictObject({
  $schema: z.string().optional(),
  id: kebab,
  title: text,
  description: text,
  tier: z.enum(tiers),
  kind: z.enum(kinds),
  category: kebab,
  /**
   * Components, blocks and screens only, and required there: the products the item is made for, so
   * that adding an item means deciding. An empty list is a general part, such as Button.
   */
  buildsFor: z.array(z.enum(products)).optional(),
  /**
   * shadcn item type, when the kind's default is wrong. An item of plain files is `registry:item`: as
   * `registry:style` the CLI stops in a project without components.json and asks to create one.
   */
  registryType: z.enum(["registry:item"]).optional(),
  tags: z.array(kebab),
  keywords: textList,
  /** npm packages the item's files import, with an optional version range. */
  dependencies: z.array(text),
  /** Ids of other items in this registry (or full URLs to items elsewhere). */
  registryDependencies: z.array(text),
  files: z.array(fileSchema).min(1),
  artwork: artworkSchema.optional(),
  /**
   * Files of invented places or people for demos and tests: their names are data, not words of the
   * interface, so the word check does not read them.
   */
  sampleData: z
    .array(z.string().regex(/^[^/\\.][^\\]*\.ts$/, "a .ts data file of the item"))
    .optional(),
  /** A short example file in the item folder (not shipped); shown under "Usage" in the docs. */
  usage: z
    .string()
    .regex(/^[^/\\.][^\\]*\.(tsx|ts|css|sh)$/, "file in the item folder, .tsx, .ts, .css or .sh"),
  whenToUse: textList.min(1),
  whenNotToUse: textList.min(1),
  /** Short, working demos beyond the usage file, up to the kind's MAX_EXAMPLES; foundation items list none. */
  examples: z.array(exampleSchema).max(MOST_EXAMPLES),
  /** Ids of items worth reading next. A link only: never a dependency, never installed. */
  related: z.array(kebab).max(MAX_RELATED),
  props: z.array(
    z.strictObject({
      name: text,
      type: text.optional(),
      /** The value the prop has when it is left out, as written in code (`"md"`, `false`). */
      default: text.optional(),
      notes: text,
    }),
  ),
  /** The preview frame's height on a phone, in px, for a part that does not fit in 300. */
  phoneHeight: z.number().int().min(300).max(600).optional(),
  /**
   * Components only: what the settings panel on the item page offers, in order. The part it changes
   * is drawn by `<id>.play.tsx`, a file that is never shipped.
   */
  settings: z.array(settingSchema).min(1).optional(),
  keyboard: z.array(z.strictObject({ keys: text, action: text })),
  accessibility: textList.min(1),
  motion: text,
  responsive: text,
  notesForAI: textList.min(1),
  /**
   * Motion recipes only: ids of the items that use the recipe. The check verifies each id names an item
   * of this registry; it is a link for the docs, never a dependency.
   */
  usedBy: z.array(kebab).optional(),
  /**
   * Motion recipes only: each property that moves, with the foundation token that sets how long. The
   * docs draw it as a timeline; the check verifies each token is a motion token the recipe's CSS reads.
   */
  timeline: z.array(timelineRowSchema).optional(),
  /** Motion recipes only: the gallery group the recipe is listed under. */
  motionGroup: z.enum(motionGroups).optional(),
  /** Shown by the shadcn CLI after the item is installed. */
  postInstall: text.optional(),
});

export const manifestSchema = manifestFields.superRefine((manifest, ctx) => {
  const most = MAX_EXAMPLES[manifest.kind];
  if (manifest.examples.length > most)
    ctx.addIssue({
      code: "custom",
      path: ["examples"],
      message: `a ${manifest.kind} lists at most ${most} examples`,
    });
  const names = PRODUCT_KINDS.includes(manifest.kind);
  if (names !== (manifest.buildsFor !== undefined))
    ctx.addIssue({
      code: "custom",
      path: ["buildsFor"],
      message: names
        ? `a ${manifest.kind} names the products it is made for, or [] for a general part`
        : `a ${manifest.kind} names no products`,
    });
});

export type Manifest = z.infer<typeof manifestSchema>;
export type ManifestFile = Manifest["files"][number];
export type ManifestExample = Manifest["examples"][number];
export type ManifestSetting = NonNullable<Manifest["settings"]>[number];

/**
 * The scene in the item folder that the docs overview shows as the item's tile. Foundation items have
 * no tile.
 */
export function coverFile(manifest: Pick<Manifest, "id" | "kind">): string | undefined {
  return manifest.kind === "foundation" ? undefined : `${manifest.id}.cover.tsx`;
}

/**
 * The editor schema. A refinement does not reach JSON Schema, so each kind whose cap is below the
 * array's own maximum gets an if/then rule here, and an editor gives the same answer as the build.
 */
export function manifestJsonSchema(): object {
  const schema = z.toJSONSchema(manifestFields, { target: "draft-7" }) as Record<string, unknown>;
  const capped = kinds.filter((kind) => MAX_EXAMPLES[kind] < MOST_EXAMPLES);
  const byCap = new Map<number, Kind[]>();
  for (const kind of capped)
    byCap.set(MAX_EXAMPLES[kind], [...(byCap.get(MAX_EXAMPLES[kind]) ?? []), kind]);
  const whenKind = (group: readonly Kind[]) => ({
    properties: { kind: { enum: group } },
    required: ["kind"],
  });
  return {
    ...schema,
    allOf: [
      ...[...byCap].map(([most, group]) => ({
        if: whenKind(group),
        then: { properties: { examples: { maxItems: most } } },
      })),
      {
        if: whenKind(PRODUCT_KINDS),
        then: { required: ["buildsFor"] },
        else: { not: { required: ["buildsFor"] } },
      },
    ],
  };
}
