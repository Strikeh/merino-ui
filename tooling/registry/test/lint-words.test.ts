import { describe, expect, it } from "vitest";
import type { Item } from "../src/load.js";
import { checkWords } from "../src/lint-words.js";
import { check, item } from "./helpers.js";

// Intent: every word an item says or shows by itself can be set by the app that uses it, with the
// English word as the default, and the registry check fails when an item has a fixed one.

const props = (...names: string[]) =>
  names.map((name) => ({ name, type: "string", notes: `Sets the ${name}.` }));

const piece = (source: string, ...names: string[]): Item =>
  item({ props: props(...names) }, source);

/** The fixed words of one item, each with its line. */
const fixed = (source: string, ...names: string[]): string[] =>
  checkWords([piece(source, ...names)]).map((error) =>
    error.replace(/^status-dot\/status-dot\.tsx:(\d+): fixed word "(.*)";.*$/, "$1 $2"),
  );

describe("registry check with a fixed word", () => {
  it("fails on the word, with the item, the file and the line", async () => {
    const source = 'export function StatusDot() {\n  return <button aria-label="Close" />;\n}\n';
    expect(await check([piece(source)])).toEqual([
      'status-dot/status-dot.tsx:2: fixed word "Close"; make it a prop with the English word as its default',
    ]);
  });
});

describe("words of an item", () => {
  it("does not read the names in a file of sample data, nor the keyboard's enter key hint", () => {
    const town = item(
      { files: [{ path: "town.ts" }], sampleData: ["town.ts"] },
      'export const sign = (el: Element) => (el.textContent = "Harbour Street");\n',
    );
    expect(checkWords([town])).toEqual([]);
    expect(
      fixed('export function StatusDot() {\n  return <input enterKeyHint="search" />;\n}\n'),
    ).toEqual([]);
  });

  it("finds what a person sees and what a screen reader says", () => {
    expect(
      fixed(`export function StatusDot({ seconds, name }: Props) {
  return (
    <div role="group" aria-label={\`Remove \${name}\`}>
      Show options
      <img alt="Profile photo" src="/a.png" />
      <span>{seconds} s</span>
    </div>
  );
}`),
    ).toEqual(["3 Remove", "4 Show options", "5 Profile photo", "6 s"]);
  });

  it("follows a word to where it is said", () => {
    expect(
      fixed(`const names = { on: "Switched on", off: "Switched off" };
const verb = (open: boolean) => (open ? "Fold the list" : "Unfold the list");
const line = (text: string) => <bdi>{text}</bdi>;
export function StatusDot({ state, open }: Props) {
  const [said, setSaid] = useState("");
  return (
    <button aria-label={verb(open)} onClick={() => setSaid("List folded")}>
      {names[state]} {said} {line("Three people left")}
    </button>
  );
}`),
    ).toEqual([
      "1 Switched on",
      "1 Switched off",
      "2 Fold the list",
      "2 Unfold the list",
      "7 List folded",
      "8 Three people left",
    ]);
  });

  it("finds the words of a toast and of a context", () => {
    expect(
      fixed(`export function StatusDot({ name }: Props) {
  const toast = useToast();
  const save = () => toast.add({ title: \`\${name} not saved\`, tone: "danger" });
  return <Names.Provider value={{ card: "Card in the middle" }}>{save}</Names.Provider>;
}`),
    ).toEqual(["3 not saved", "4 Card in the middle"]);
  });

  it("accepts a word that is the default of a prop, by itself or in an object of words", () => {
    expect(
      fixed(
        `const defaultLabels: Labels = { open: "Open the menu", left: (n) => \`\${n} days left\` };
export function StatusDot({ closeLabel = "Close", title, labels: labelsProp, children }: Props) {
  const labels = { ...defaultLabels, ...labelsProp };
  return (
    <div title={labels.open}>
      {title ?? "Nothing here yet"} {labels.left(3)} {closeLabel} {children ?? <p>Folders</p>}
    </div>
  );
}`,
        "closeLabel",
        "title",
        "labels",
        "children",
      ),
    ).toEqual([]);
  });

  it("finds a default that the item's documentation does not name", () => {
    expect(
      fixed(`export function StatusDot({ closeLabel = "Close" }: Props) {
  return <button>{closeLabel}</button>;
}`),
    ).toEqual(["1 Close"]);
  });

  it("tells the fixed word of an object from its neighbour with a prop", () => {
    expect(
      fixed(
        `const rooms = { empty: { name: "Nobody is here", title: "This room is empty" } };
export function StatusDot({ state, title }: Props) {
  const room = rooms[state];
  return <h1 aria-label={room.name}>{title ?? room.title}</h1>;
}`,
        "title",
      ),
    ).toEqual(["1 Nobody is here"]);
  });

  it("finds the month of a date and the 'and' of a list that are always English", () => {
    const status = (locale: string) => `const joined = new Intl.ListFormat(${locale});
export function StatusDot({ locale = "en-GB", day, names }: Props) {
  const year = day.toLocaleDateString("en-GB", { year: "numeric" });
  return (
    <p>
      {day.toLocaleDateString(${locale}, { day: "numeric", month: "short" })} {year} {joined.format(names)}
    </p>
  );
}`;
    expect(checkWords([piece(status('"en-GB"'), "locale")])).toEqual([
      'status-dot/status-dot.tsx:1: new Intl.ListFormat("en-GB") always writes English; take its locale from a prop',
      'status-dot/status-dot.tsx:6: day.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) always writes English; take its locale from a prop',
    ]);
    expect(checkWords([piece(status("locale"), "locale")])).toEqual([]);
  });

  it("leaves out what nobody reads", () => {
    expect(
      fixed(`const tones = { idle: "bg-fill text-fg", busy: "bg-accent" };
const isKey = (event: KeyboardEvent, key: string) => event.key === key;
export function StatusDot({ state, size }: Props) {
  if (!size) throw new Error("StatusDot must have a size");
  if (state === "Busy now") console.warn("StatusDot: Busy now is not a state");
  return (
    <span role="status" data-slot="status-dot" className={tones[state]} style={{ width: \`\${size}px\` }}>
      <kbd aria-keyshortcuts="Control+Enter" onKeyDown={(event) => isKey(event, "Enter")} />
    </span>
  );
}`),
    ).toEqual([]);
  });
});

describe("words an item leaves to another item", () => {
  const dialog = item(
    { id: "dialog", files: [{ path: "dialog.tsx" }], props: props("closeLabel") },
    `export function DialogBox({ closeLabel = "Close", children }: Props) {
  return <div>{children}<button aria-label={closeLabel} /></div>;
}`,
  );
  const around = (use: string, ...names: string[]): string[] =>
    checkWords([
      dialog,
      piece(
        `export function StatusDot({ ${names[0] ?? ""}, ...props }: Props) {
  return ${use};
}`,
        ...names,
      ),
    ]);
  const missing =
    "status-dot/status-dot.tsx:2: <DialogBox> says a word of its own; hand on its closeLabel from a prop";

  it("finds one that is not handed on, also beside a spread the item writes itself", () => {
    expect(around("<DialogBox />")).toEqual([missing]);
    expect(around('<DialogBox {...{ "data-slot": "dot" }} />')).toEqual([missing]);
  });

  it("accepts one that comes from a prop, or in the props the app gives", () => {
    expect(around("<DialogBox closeLabel={shutLabel} />", "shutLabel")).toEqual([]);
    expect(around("<DialogBox {...props} />")).toEqual([]);
  });

  it("asks the same of an item that takes the word from the one between", () => {
    const outer = item(
      { id: "sheet", files: [{ path: "sheet.tsx" }] },
      "export function Sheet() {\n  return <StatusDot />;\n}",
    );
    const between = piece(
      `export function StatusDot({ shutLabel }: Props) {
  return <DialogBox closeLabel={shutLabel} />;
}`,
      "shutLabel",
    );
    expect(checkWords([dialog, between, outer])).toEqual([
      "sheet/sheet.tsx:2: <StatusDot> says a word of its own; hand on its shutLabel from a prop",
    ]);
  });

  it("knows an item's own component from another item's with the same name", () => {
    expect(
      checkWords([
        dialog,
        piece(`function DialogBox({ size }: Props) {
  return <i style={{ width: size }} />;
}
export function StatusDot() {
  return <DialogBox size={4} />;
}`),
      ]),
    ).toEqual([]);
  });

  it("asks nothing for a component that takes the words inside another of its props", () => {
    const source = `function Foot({ spoken }: { spoken: Spoken }) {
  const { labels } = spoken;
  return <DialogBox closeLabel={labels.shut} />;
}
export function StatusDot({ labels }: Props) {
  return <Foot spoken={{ labels }} />;
}`;
    expect(checkWords([dialog, piece(source, "labels")])).toEqual([]);
  });

  it("asks nothing for an item's component because another item has a private one of that name", () => {
    const row = item(
      { id: "row", files: [{ path: "row.tsx" }] },
      "export function Row({ children }: Props) {\n  return <div>{children}</div>;\n}",
    );
    const withPrivateRow = piece(
      `function Row({ shutLabel }: Props) {
  return <DialogBox closeLabel={shutLabel} />;
}
export function StatusDot({ shutLabel }: Props) {
  return <Row shutLabel={shutLabel} />;
}`,
      "shutLabel",
    );
    const sheet = item(
      { id: "sheet", files: [{ path: "sheet.tsx" }] },
      "export function Sheet() {\n  return <Row />;\n}",
    );
    expect(checkWords([dialog, row, withPrivateRow, sheet])).toEqual([]);
  });
});
