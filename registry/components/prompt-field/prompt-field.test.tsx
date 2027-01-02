import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { PromptField, type PromptFile } from "./prompt-field";
import { Demo } from "./prompt-field.demo";

describeContract({
  slot: "prompt-field",
  render: (props) => <PromptField {...props} />,
  passthrough: (container) => container.querySelector("textarea"),
});

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });

describe("interaction", () => {
  // The plan's ask: "Enter sends, Shift Enter breaks the line".
  it("sends the text with Enter and empties the field", async () => {
    const send = vi.fn();
    render(<PromptField onSubmit={send} />);
    await userEvent.type(box(), "Summarise the call{Enter}");
    expect(send).toHaveBeenCalledWith("Summarise the call", []);
    expect(box().value).toBe("");
  });

  it("breaks the line with Shift and Enter", async () => {
    const send = vi.fn();
    render(<PromptField onSubmit={send} />);
    await userEvent.type(box(), "One{Shift>}{Enter}{/Shift}Two");
    expect(box().value).toBe("One\nTwo");
    expect(send).not.toHaveBeenCalled();
  });

  // The plan's ask: "typing through an input method never sends". Chromium flags the confirming
  // Enter as composing; Safari ends the composition first and leaves only key code 229.
  it.each([
    ["while composing", { isComposing: true, keyCode: 13 }],
    ["with Safari's key code 229", { isComposing: false, keyCode: 229 }],
  ])("does not send on the Enter of an input method %s", (_, key) => {
    const send = vi.fn();
    render(<PromptField defaultValue="日本" onSubmit={send} />);
    fireEvent.keyDown(box(), { key: "Enter", ...key });
    expect(send).not.toHaveBeenCalled();
    expect(box().value).toBe("日本");
  });

  it("sends nothing while the field is blank", async () => {
    const send = vi.fn();
    render(<PromptField onSubmit={send} />);
    await userEvent.type(box(), "   {Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps a controlled field on the parent's value", async () => {
    const change = vi.fn();
    render(<PromptField value="Fixed" onValueChange={change} />);
    await userEvent.type(box(), "!");
    expect(change).toHaveBeenCalledWith("Fixed!");
    expect(box().value).toBe("Fixed");
  });

  // The plan's ask: "Send turns into Stop".
  it("turns Send into Stop while busy, and Enter sends nothing", async () => {
    const send = vi.fn();
    const stop = vi.fn();
    render(<PromptField busy defaultValue="Next question" onSubmit={send} onStop={stop} />);
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    await userEvent.type(box(), "{Enter}");
    expect(send).not.toHaveBeenCalled();
    expect(box().value).toBe("Next question");
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(stop).toHaveBeenCalledTimes(1);
  });

  // The plan's ask: "files as Tag chips with a named remove".
  it("names each file's remove button and sends the files that are left", async () => {
    const send = vi.fn();
    function Owner() {
      const [files, setFiles] = useState<PromptFile[]>([
        { id: "a", name: "brief.pdf" },
        { id: "b", name: "rows.csv" },
      ]);
      return (
        <PromptField
          files={files}
          onRemoveFile={(id) => setFiles((list) => list.filter((f) => f.id !== id))}
          onSubmit={send}
        />
      );
    }
    render(<Owner />);
    await userEvent.click(screen.getByRole("button", { name: "Remove brief.pdf" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove rows.csv" }));
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(send).toHaveBeenCalledWith("", [{ id: "b", name: "rows.csv" }]);
  });
});

// The showcase plan's ask: an optional slot for the send button, such as Send and close.
describe("own send control", () => {
  const own = <button type="button">Send and close</button>;

  it("stands where Send was", () => {
    render(<PromptField send={own} />);
    expect(screen.getByRole("button", { name: "Send and close" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
  });

  it("leaves Enter sending through onSubmit", async () => {
    const send = vi.fn();
    render(<PromptField send={own} onSubmit={send} />);
    await userEvent.type(box(), "Hello{Enter}");
    expect(send).toHaveBeenCalledWith("Hello", []);
  });

  it("keeps the text on Enter when nothing takes a submit, and breaks the line", async () => {
    render(<PromptField send={own} />);
    await userEvent.type(box(), "One{Enter}Two");
    expect(box().value).toBe("One\nTwo");
  });
});

describe("keyboard", () => {
  // The plan's ask: "Escape stops".
  it("stops with Escape from the text box and from the Stop button, only while busy", async () => {
    const stop = vi.fn();
    const { rerender } = render(<PromptField busy onStop={stop} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(box());
    await userEvent.keyboard("{Escape}");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Stop" }));
    await userEvent.keyboard("{Escape}");
    expect(stop).toHaveBeenCalledTimes(2);
    rerender(<PromptField onStop={stop} />);
    await userEvent.keyboard("{Escape}");
    expect(stop).toHaveBeenCalledTimes(2);
  });

  it("keeps focus on the button once a stopped field has nothing to send", async () => {
    function Owner() {
      const [busy, setBusy] = useState(true);
      return <PromptField busy={busy} onStop={() => setBusy(false)} />;
    }
    render(<Owner />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    const spent = screen.getByRole("button", { name: "Send" });
    expect(document.activeElement).toBe(spent);
    expect(spent.getAttribute("aria-disabled")).toBe("true");
  });
});

describe("axe", () => {
  it("has no violations with files, busy and disabled", async () => {
    const { container } = render(
      <>
        <PromptField files={[{ id: "a", name: "brief.pdf" }]} onRemoveFile={() => undefined} />
        <PromptField label="Reply" busy />
        <PromptField label="Closed thread" disabled />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("can fail: a tool button without a name is reported", async () => {
    const { container } = render(<PromptField tools={<button type="button" />} />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});

describe("prompt field demo", () => {
  // Intent (request): the buttons of the preview, attaching a file and stopping a reply, work.
  it("Attach a file adds one, and Stop ends the reply under way", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Attach a file" }));
    expect(screen.getByText("notes-1.txt")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
  });
});
