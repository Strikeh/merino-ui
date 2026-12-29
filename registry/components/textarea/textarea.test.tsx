import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Textarea } from "./textarea";

describeContract({
  slot: "textarea",
  passthrough: (container) => container.querySelector("textarea"),
  render: (props) => <Textarea label="Message" {...props} />,
});

describe("interaction", () => {
  it("names the textarea with its label", () => {
    render(<Textarea label="Message" />);
    expect(screen.getByRole("textbox", { name: "Message" }).tagName).toBe("TEXTAREA");
  });

  it("works uncontrolled: typing changes the value and reports it", async () => {
    const onValueChange = vi.fn();
    render(<Textarea label="Message" defaultValue="Hi" onValueChange={onValueChange} />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    await userEvent.type(field, "!");
    expect(field.value).toBe("Hi!");
    expect(onValueChange).toHaveBeenLastCalledWith("Hi!");
  });

  it("works controlled: the parent owns the value", async () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <Textarea label="Code" value={value} onValueChange={(v) => setValue(v.toUpperCase())} />
      );
    }
    render(<Controlled />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    await userEvent.type(field, "ab");
    expect(field.value).toBe("AB");
  });

  it("accepts line breaks", async () => {
    render(<Textarea label="Message" />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    await userEvent.type(field, "one{Enter}two");
    expect(field.value).toBe("one\ntwo");
  });

  it("counts characters against maxLength, uncontrolled and controlled", async () => {
    const { rerender } = render(
      <Textarea label="Bio" maxLength={20} showCount defaultValue="abc" />,
    );
    expect(screen.getByText("3 / 20")).toBeTruthy();
    await userEvent.type(screen.getByRole("textbox"), "de");
    expect(screen.getByText("5 / 20")).toBeTruthy();
    rerender(<Textarea label="Bio" maxLength={20} showCount value="abcdefgh" />);
    expect(screen.getByText("8 / 20")).toBeTruthy();
  });

  it("shows no count without maxLength", () => {
    const { container } = render(<Textarea label="Bio" showCount />);
    expect(container.querySelector('[data-slot="textarea-count"]')).toBeNull();
  });

  it("marks the field invalid and links the error message", () => {
    render(<Textarea label="Message" error="Write at least ten characters." />);
    const field = screen.getByRole("textbox", { name: "Message" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    const message = screen.getByText("Write at least ten characters.");
    expect(field.getAttribute("aria-describedby")?.split(" ")).toContain(message.id);
  });

  it("links the description to the textarea", () => {
    render(<Textarea label="Message" description="We reply in a day." />);
    const help = screen.getByText("We reply in a day.");
    expect(screen.getByRole("textbox").getAttribute("aria-describedby")?.split(" ")).toContain(
      help.id,
    );
  });

  it("does not accept typing while disabled", async () => {
    render(<Textarea label="Note" disabled defaultValue="Locked" />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    await userEvent.type(field, "x");
    expect(field.value).toBe("Locked");
  });

  it("submits its name and value with a form", () => {
    const { container } = render(
      <form>
        <Textarea label="Message" name="message" defaultValue="Hello" />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.get("message")).toBe("Hello");
  });
});

describe("keyboard", () => {
  it("is reached by Tab in order and skipped when disabled", async () => {
    render(
      <>
        <Textarea label="First" />
        <Textarea label="Skipped" disabled />
        <Textarea label="Third" />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "First" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Third" }));
  });

  it("moves focus to the textarea when its label is activated", async () => {
    render(<Textarea label="Message" />);
    await userEvent.click(screen.getByText("Message"));
    expect(document.activeElement).toBe(screen.getByRole("textbox"));
  });
});

describe("axe", () => {
  it("has no violations in default, described, counted, invalid and disabled states", async () => {
    const { container } = render(
      <div>
        <Textarea label="Message" description="We reply in a day." />
        <Textarea label="Bio" maxLength={100} showCount />
        <Textarea label="Feedback" error="Required." />
        <Textarea label="Note" disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an unlabelled textarea, proving the check can fail", async () => {
    const { container } = render(<textarea />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
