import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { CodeEditor, colorLines, type CodeEditorProps } from "./code-editor";
import { codeHtml } from "./code-typing";

const invoice = `const billing = createClient({
  key: "YOUR_API_KEY",
  from: "invoices@YOUR_DOMAIN",
});
replyTo("support@YOUR_DOMAIN");`;

const places = [
  { name: "API key", text: "YOUR_API_KEY" },
  { name: "Domain", text: "YOUR_DOMAIN" },
];

describeContract({
  slot: "code-editor",
  composable: false,
  passthrough: (container) => container.querySelector("textarea"),
  render: (props) => <CodeEditor label="Snippet" defaultValue="a();" {...props} />,
});

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const lines = (container: HTMLElement) => [
  ...container.querySelectorAll('[data-slot="code-editor-lines"] > div'),
];
const drawnText = (container: HTMLElement) =>
  lines(container)
    .map((row) => row.textContent)
    .join("\n");
const selected = () => box().value.slice(box().selectionStart, box().selectionEnd);
// Comments and punctuation share the muted ink: a line inside a comment is one muted part.
const muted = (line: Element | undefined) =>
  [...(line?.querySelectorAll(".text-fg-muted") ?? [])].map((part) => part.textContent);

const Editor = (props: Partial<CodeEditorProps>) => (
  <>
    <CodeEditor label="Snippet" language="ts" copyable={false} {...props} />
    <button type="button">Save</button>
  </>
);
const nextButton = () => screen.getByRole("button", { name: "Save" });
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)));

/** Puts the caret at `offset` the way a press there does. */
async function pressAt(user: ReturnType<typeof userEvent.setup>, offset: number) {
  await user.click(box());
  box().setSelectionRange(offset, offset);
  fireEvent(document, new Event("selectionchange"));
}

describe("interaction", () => {
  // Plan: a real textarea over a coloured copy with one block per line.
  it("draws one line under the text box for each line of the code, as it is typed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<Editor defaultValue="a();" onValueChange={onValueChange} />);
    await pressAt(user, 4);
    await user.keyboard("{Enter}b();");
    expect(box().value).toBe("a();\nb();");
    expect(drawnText(container)).toBe("a();\nb();");
    expect(onValueChange).toHaveBeenLastCalledWith("a();\nb();");
  });

  // Plan, done means: recoloring below an opened comment.
  it("colours the lines below a comment as it opens and again as it closes", () => {
    const { container } = render(<Editor defaultValue={"\nconst a = 1;\nconst b = 2;"} />);
    fireEvent.change(box(), { target: { value: "/*\nconst a = 1;\nconst b = 2;" } });
    expect(muted(lines(container)[2])).toEqual(["const b = 2;"]);
    fireEvent.change(box(), { target: { value: "/*\n*/const a = 1;\nconst b = 2;" } });
    expect(muted(lines(container)[2])).toEqual(["=", ";"]);
    fireEvent.change(box(), { target: { value: "/*\n*/const a = 1;\nconst b = 2;\n/*" } });
    expect(muted(lines(container)[1])).toEqual(["*/", "=", ";"]);
  });

  // Plan: colours stop above 5,000 lines.
  it("colours 5,000 lines and draws a longer file plain", () => {
    const coloured = (count: number) =>
      codeHtml(Array(count).fill("let a;").join("\n"), "typescript").includes("text-code-keyword");
    expect(coloured(5000)).toBe(true);
    expect(coloured(5001)).toBe(false);
  });

  // Contract, controlled use: the box stays on the parent's value until the parent changes it.
  it("follows a controlled value, and draws what the parent kept", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Editor value="one" />);
    await pressAt(user, 3);
    await user.keyboard("x");
    await settle();
    expect(box().value).toBe("one");
    expect(drawnText(container)).toBe("one");
    rerender(<Editor value="two" />);
    expect(drawnText(container)).toBe("two");
  });

  // Plan, done means: a composed word stays whole.
  it("leaves the keys alone while a word is being composed", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="a" />);
    await pressAt(user, 1);
    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      isComposing: true,
      bubbles: true,
      cancelable: true,
    });
    fireEvent(box(), event);
    expect(event.defaultPrevented).toBe(false);
    expect(box().value).toBe("a");
  });

  // Plan, done means: the form sends the text.
  it("sends its text with a form under its name", async () => {
    const user = userEvent.setup();
    const sent = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sent(new FormData(event.currentTarget).get("note"));
        }}
      >
        <CodeEditor label="Note" name="note" defaultValue="# One" />
        <button type="submit">Send</button>
      </form>,
    );
    await pressAt(user, 5);
    await user.keyboard(" two");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(sent).toHaveBeenCalledWith("# One two");
  });

  // Plan, done means: a value on every line that holds it.
  it("writes a place's value into every line that holds it once the place is left", async () => {
    const user = userEvent.setup();
    const { container } = render(<Editor defaultValue={invoice} places={places} />);
    expect(screen.getByText("0 of 2 filled in")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Domain, to fill in" }));
    expect(selected()).toBe("YOUR_DOMAIN");
    await user.keyboard("example.com");
    expect(box().value).toContain("support@YOUR_DOMAIN");
    await user.click(screen.getByRole("button", { name: "API key, to fill in" }));
    fireEvent(document, new Event("selectionchange"));
    expect(box().value).toContain("invoices@example.com");
    expect(box().value).toContain("support@example.com");
    expect(drawnText(container)).toBe(box().value);
    expect(screen.getByRole("status", { name: "" }).textContent).toBe(
      "Domain filled in on 2 lines",
    );
    expect(screen.getByRole("button", { name: "Domain, filled in" })).toBeTruthy();
    expect(screen.getByText("1 of 2 filled in")).toBeTruthy();
    expect(selected()).toBe("YOUR_API_KEY");
  });

  // Plan: a place moves with every edit around it.
  it("keeps a place on its text when lines are added above it", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue={invoice} places={places} />);
    await pressAt(user, 0);
    await user.keyboard("// send{Enter}");
    await user.click(screen.getByRole("button", { name: "API key, to fill in" }));
    expect(selected()).toBe("YOUR_API_KEY");
  });

  // Plan: Copy always works and says how many are still open; numbers are never copied.
  it("copies the code without line numbers and says how many places are open", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<CodeEditor label="Snippet" defaultValue={invoice} places={places} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith(invoice);
    expect(
      await screen.findByRole("button", { name: "Copied, 2 places still to fill in" }),
    ).toBeTruthy();
  });

  // Plan: an error line with a message and a jump to the line.
  it("marks the line an error names and takes the caret to its end", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Editor
        defaultValue={'{\n  "days": 30\n}'}
        error={{ message: "A comma is missing.", line: 2 }}
      />,
    );
    expect(box().getAttribute("aria-invalid")).toBe("true");
    const described = box().getAttribute("aria-describedby")!.split(" ");
    expect(described.map((i) => document.getElementById(i)?.textContent)).toContain(
      "Line 2A comma is missing.",
    );
    expect(lines(container).map((line) => line.hasAttribute("data-error"))).toEqual([
      false,
      true,
      false,
    ]);
    await user.click(screen.getByRole("button", { name: "Line 2" }));
    expect(document.activeElement).toBe(box());
    expect(box().value.slice(0, box().selectionStart)).toBe('{\n  "days": 30');
  });

  it("is named by its label and its file name, and shows the label only without one", () => {
    const { container, rerender } = render(<CodeEditor label="Settings" fileName="account.json" />);
    expect(screen.getByRole("textbox", { name: "Settings account.json" })).toBeTruthy();
    const label = () => container.querySelector('[data-slot="field-label"]')!.parentElement!;
    expect(label().className).toContain("[&>[data-slot=field-label]]:sr-only");
    rerender(<CodeEditor label="Settings" />);
    expect(screen.getByRole("textbox", { name: "Settings" })).toBeTruthy();
    expect(label().className).not.toContain("sr-only");
  });

  // Plan: the reader is exported, so an app can color Code block's lines with it.
  it("reads code for another component to colour, keeping every character", () => {
    expect(colorLines('const a = "b"; // c', "ts")).toEqual([
      [
        ["keyword", "const"],
        ["", " a "],
        ["mark", "="],
        ["", " "],
        ["string", '"b"'],
        ["mark", ";"],
        ["", " "],
        ["comment", "// c"],
      ],
    ]);
  });
});

describe("keyboard", () => {
  // Plan, done means: Tab in all three moments.
  it("lets Tab pass before anything is typed, indents after, and leaves after Escape", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="a();" />);
    await user.tab();
    expect(document.activeElement).toBe(box());
    await user.tab();
    expect(document.activeElement).toBe(nextButton());
    expect(box().value).toBe("a();");

    await pressAt(user, 0);
    await user.tab();
    expect(box().value).toBe("  a();");
    expect(document.activeElement).toBe(box());
    await user.tab({ shift: true });
    expect(box().value).toBe("a();");

    await user.keyboard("{Escape}");
    await user.tab();
    expect(document.activeElement).toBe(nextButton());
    expect(box().value).toBe("a();");
  });

  // Plan: with places, Tab arrives at the first empty one, goes to the next and leaves after the last.
  it("goes from place to place with Tab and leaves after the last", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue={invoice} places={places} />);
    await user.tab();
    await settle();
    expect(selected()).toBe("YOUR_API_KEY");
    await user.keyboard("north-1");
    await user.tab();
    fireEvent(document, new Event("selectionchange"));
    expect(selected()).toBe("YOUR_DOMAIN");
    await user.keyboard("a.example");
    await user.tab();
    expect(document.activeElement).not.toBe(box());
    expect(box().value).toContain("support@a.example");
  });

  // Plan: Tab goes from place to place. Also when the second press is as quick as the first.
  it("counts a Tab pressed before the first place is selected from that place", async () => {
    render(<Editor defaultValue={invoice} places={places} />);
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => box().focus());
    const passed = fireEvent.keyDown(box(), { key: "Tab" });
    await settle();
    expect(passed).toBe(false);
    expect(selected()).toBe("YOUR_DOMAIN");
  });

  // Plan: Enter keeps the indent and adds a level after an open bracket; a closing bracket steps back.
  it("keeps the indent on Enter, steps back on a closing bracket, and comments with Ctrl /", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="if (a) {" />);
    await pressAt(user, 8);
    await user.keyboard("{Enter}b();{Enter}}");
    expect(box().value).toBe("if (a) {\n  b();\n}");
    await user.keyboard("{Control>}/{/Control}");
    expect(box().value).toBe("if (a) {\n  b();\n// }");
  });

  // Plan: a phone gets a row of keys for what its keyboard hides.
  it("types and indents from the row of keys", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="a" />);
    await pressAt(user, 1);
    await user.click(screen.getByRole("button", { name: "{" }));
    await user.click(screen.getByRole("button", { name: "Indent" }));
    expect(box().value).toBe("a{  ");
  });

  it("never takes Tab in a read-only box", async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="a();" readOnly />);
    await pressAt(user, 0);
    await user.keyboard("{ArrowRight}{ArrowLeft}");
    await user.tab();
    expect(document.activeElement).toBe(nextButton());
    expect(box().value).toBe("a();");
  });
});

describe("axe", () => {
  function Checked() {
    const [value, setValue] = useState(invoice);
    return (
      <div>
        <CodeEditor
          label="Snippet"
          fileName="send.ts"
          language="ts"
          value={value}
          onValueChange={setValue}
          places={places}
          error={{ message: "A key is missing.", line: 2 }}
        />
        <CodeEditor label="Notes" placeholder="Write here" />
        <CodeEditor label="Locked" defaultValue="a" readOnly copyable={false} />
        <CodeEditor label="Off" defaultValue="a" disabled />
      </div>
    );
  }

  it("has no violations with places and an error, empty, read-only and disabled", async () => {
    const { container } = render(<Checked />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a box named by nothing, proving the check can fail", async () => {
    const { container } = render(<CodeEditor label="" />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
