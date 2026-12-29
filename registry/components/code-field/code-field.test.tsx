import { DirectionProvider } from "@base-ui/react/direction-provider";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { CodeField } from "./code-field";

describeContract({
  slot: "code-field",
  passthrough: (container) => container.querySelector('[data-slot="code-field-boxes"]'),
  render: (props) => <CodeField label="Verification code" {...props} />,
});

function boxes(): HTMLInputElement[] {
  return Array.from(document.querySelectorAll<HTMLInputElement>('[data-slot="code-field-box"]'));
}

describe("interaction", () => {
  it("draws one box per character of length, six by default", () => {
    const { rerender } = render(<CodeField label="Verification code" />);
    expect(boxes()).toHaveLength(6);
    rerender(<CodeField label="Verification code" length={4} />);
    expect(boxes()).toHaveLength(4);
  });

  it("types into each box in turn and reports the whole code", async () => {
    const onValueChange = vi.fn();
    render(<CodeField label="Verification code" length={4} onValueChange={onValueChange} />);
    await userEvent.click(boxes()[0]!);
    await userEvent.keyboard("4821");
    expect(boxes().map((box) => box.value)).toEqual(["4", "8", "2", "1"]);
    expect(onValueChange).toHaveBeenLastCalledWith("4821");
  });

  it("fills every box when a whole code is pasted into the first", async () => {
    const onComplete = vi.fn();
    render(<CodeField label="Verification code" onComplete={onComplete} />);
    await userEvent.click(boxes()[0]!);
    await userEvent.paste("905317");
    expect(boxes().map((box) => box.value)).toEqual(["9", "0", "5", "3", "1", "7"]);
    expect(onComplete).toHaveBeenCalledWith("905317");
  });

  it("refuses letters in a numeric code", async () => {
    render(<CodeField label="Verification code" length={4} />);
    await userEvent.click(boxes()[0]!);
    await userEvent.keyboard("a1b2");
    expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
  });

  it("accepts letters with validationType alphanumeric", async () => {
    render(<CodeField label="Invite code" length={4} validationType="alphanumeric" />);
    await userEvent.click(boxes()[0]!);
    await userEvent.keyboard("a1b2");
    expect(boxes().map((box) => box.value)).toEqual(["a", "1", "b", "2"]);
  });

  it("works controlled: the parent owns the value", async () => {
    function Controlled() {
      const [value, setValue] = useState("12");
      return <CodeField label="Code" length={4} value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    expect(boxes().map((box) => box.value)).toEqual(["1", "2", "", ""]);
    await userEvent.click(boxes()[2]!);
    await userEvent.keyboard("9");
    expect(boxes().map((box) => box.value)).toEqual(["1", "2", "9", ""]);
  });

  it("marks the boxes invalid and links the error", () => {
    render(<CodeField label="Verification code" error="That code has expired." />);
    expect(boxes()[0]!.getAttribute("aria-invalid")).toBe("true");
    const group = screen.getByRole("group", { name: "Verification code" });
    expect(group.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByText("That code has expired.").id,
    );
  });

  it("does not accept typing while disabled", async () => {
    render(<CodeField label="Verification code" length={4} disabled />);
    await userEvent.type(boxes()[0]!, "1");
    expect(boxes()[0]!.value).toBe("");
  });

  it("masks the characters with mask", () => {
    render(<CodeField label="PIN" length={4} mask defaultValue="1234" />);
    expect(boxes().every((box) => box.type === "password")).toBe(true);
  });
});

describe("keyboard", () => {
  it("is one tab stop, entered at the last filled box, and moves with the arrow keys", async () => {
    render(
      <>
        <CodeField label="Verification code" length={4} defaultValue="1234" />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    const last = boxes()[3];
    expect(document.activeElement).toBe(last);
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(boxes()[2]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(last);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  // Intent: a DirectionProvider that turns an app's arrow keys to rtl leaves the boxes alone. They run from
  // left to right there too, so ArrowLeft still goes to the digit before.
  it("moves left with ArrowLeft in an app that runs right to left", async () => {
    render(
      <DirectionProvider direction="rtl">
        <CodeField label="Verification code" length={4} defaultValue="1234" />
      </DirectionProvider>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(boxes()[2]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(boxes()[3]);
  });

  // Intent: a code in Hebrew letters is read from the right. Its next box stands to the left, and only a
  // browser lays the boxes out, so the direction their row carries stands for that here.
  it('turns the boxes and the arrow keys round with dir="rtl"', async () => {
    render(
      <CodeField label="קוד" dir="rtl" length={4} validationType="none" defaultValue="אבגד" />,
    );
    expect(screen.getByRole("group", { name: "קוד" }).getAttribute("dir")).toBe("rtl");
    await userEvent.tab();
    expect(document.activeElement).toBe(boxes()[3]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(boxes()[2]);
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(boxes()[3]);
  });

  it("steps back and clears with Backspace", async () => {
    render(<CodeField label="Verification code" length={4} />);
    await userEvent.click(boxes()[0]!);
    await userEvent.keyboard("12{Backspace}");
    expect(boxes().map((box) => box.value)).toEqual(["1", "", "", ""]);
  });
});

describe("axe", () => {
  it("has no violations with a description, an error and disabled", async () => {
    const { container } = render(
      <div>
        <CodeField label="Verification code" description="We sent it by text." />
        <CodeField label="Backup code" error="That code has expired." />
        <CodeField label="Old code" disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a bare input with no name, proving the check can fail", async () => {
    const { container } = render(<input inputMode="numeric" />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
