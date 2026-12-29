import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { CodeBlock } from "./code-block";

const invoice = `const total = lines.reduce((sum, line) =>
  sum + line.quantity * line.price, 0);
await send(invoice, { to: client.email });
`;

describeContract({
  slot: "code-block",
  composable: false,
  render: (props) => <CodeBlock code={invoice} fileName="invoice.ts" {...props} />,
});

const lineTexts = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-slot="code-block-text"]')].map((l) => l.textContent);
const numbers = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-slot="code-block-number"]')].map((n) => n.textContent);

afterEach(() => {
  vi.restoreAllMocks();
});

/** user-event installs its own clipboard stub on setup, so the test's stub goes in after it. */
function withClipboard(writeText: (text: string) => Promise<void>) {
  const session = userEvent.setup();
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return session;
}

describe("interaction", () => {
  // The plan's ask: file name, line numbers, highlighted lines and the Copy button.
  it("shows the file name, one numbered row per line and no empty row for the final newline", () => {
    const { container } = render(<CodeBlock code={invoice} fileName="invoice.ts" />);
    expect(container.querySelector('[data-slot="code-block-file"]')?.textContent).toBe(
      "invoice.ts",
    );
    expect(lineTexts(container)).toEqual([
      "const total = lines.reduce((sum, line) =>",
      "  sum + line.quantity * line.price, 0);",
      "await send(invoice, { to: client.email });",
    ]);
    expect(numbers(container)).toEqual(["1", "2", "3"]);
  });

  it("numbers an excerpt from its start line and marks highlighted lines by that number", () => {
    const { container } = render(
      <CodeBlock code={"a();\nb();\nc();"} startLine={41} highlightLines={[42]} />,
    );
    expect(numbers(container)).toEqual(["41", "42", "43"]);
    const marked = [...container.querySelectorAll("[data-highlighted]")].map(
      (line) => line.querySelector('[data-slot="code-block-text"]')?.textContent,
    );
    expect(marked).toEqual(["b();"]);
  });

  it("keeps line numbers out of the copied text and hides them from assistive technology", () => {
    const { container } = render(<CodeBlock code="a();" />);
    const number = container.querySelector('[data-slot="code-block-number"]');
    expect(number?.getAttribute("aria-hidden")).toBe("true");
    expect(number?.className).toContain("select-none");
  });

  it("hides line numbers when asked", () => {
    const { container } = render(<CodeBlock code="a();" lineNumbers={false} />);
    expect(numbers(container)).toEqual([]);
  });

  // The plan's ask: colours come from the caller's highlighter.
  it("draws the caller's highlighted lines in place of the plain text", () => {
    const { container } = render(
      <CodeBlock
        code={"const a = 1;"}
        lines={[
          <span key="1">
            <span className="text-accent-text">const</span> a = 1;
          </span>,
        ]}
      />,
    );
    expect(container.querySelector(".text-accent-text")?.textContent).toBe("const");
    expect(lineTexts(container)).toEqual(["const a = 1;"]);
  });

  it("copies the plain code, not the highlighted nodes", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = withClipboard(writeText);
    render(<CodeBlock code={invoice} fileName="invoice.ts" lines={[<b key="x">x</b>]} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith(invoice);
    expect(await screen.findByText("Copied", { selector: '[role="status"]' })).toBeTruthy();
  });

  it("drops the header when there is no file name and no Copy button", () => {
    const { container } = render(<CodeBlock code="a();" copyable={false} />);
    expect(container.querySelector('[data-slot="code-block-header"]')).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("keyboard", () => {
  it("reaches Copy with Tab and copies with Enter", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = withClipboard(writeText);
    render(<CodeBlock code="pnpm install" fileName="Terminal" />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy" }));
    await user.keyboard("{Enter}");
    expect(writeText).toHaveBeenCalledWith("pnpm install");
  });
});

describe("axe", () => {
  it("has no violations with a header, numbers and a marked line, or bare", async () => {
    const { container } = render(
      <div>
        <CodeBlock code={invoice} fileName="invoice.ts" highlightLines={[3]} />
        <CodeBlock code="pnpm install" label="Install command" lineNumbers={false} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a highlighter's unnamed image in a line, proving the check can fail", async () => {
    const { container } = render(
      <CodeBlock code="logo();" lines={[<span key="1" role="img" />]} copyable={false} />,
    );
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
