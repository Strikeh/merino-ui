import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  type AccordionProps,
} from "./accordion";

function Example(props: Partial<AccordionProps>) {
  return (
    <Accordion {...props}>
      <AccordionItem value="one">
        <AccordionTrigger>First question</AccordionTrigger>
        <AccordionPanel>First answer</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="two">
        <AccordionTrigger>Second question</AccordionTrigger>
        <AccordionPanel>Second answer</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="three" disabled>
        <AccordionTrigger>Third question</AccordionTrigger>
        <AccordionPanel>Third answer</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });
const expanded = (name: string) => trigger(name).getAttribute("aria-expanded");

describeContract({
  slot: "accordion",
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("opens an item on click and closes the previously open one in single mode", async () => {
    render(<Example defaultValue={["one"]} />);
    expect(expanded("First question")).toBe("true");
    await userEvent.click(trigger("Second question"));
    expect(expanded("Second question")).toBe("true");
    expect(expanded("First question")).toBe("false");
  });

  it("keeps several items open with multiple", async () => {
    render(<Example multiple defaultValue={["one"]} />);
    await userEvent.click(trigger("Second question"));
    expect(expanded("First question")).toBe("true");
    expect(expanded("Second question")).toBe("true");
  });

  it("closes an open item when its trigger is pressed again", async () => {
    render(<Example defaultValue={["one"]} />);
    await userEvent.click(trigger("First question"));
    expect(expanded("First question")).toBe("false");
  });

  it("reports the open values on change", async () => {
    const onValueChange = vi.fn();
    render(<Example multiple onValueChange={onValueChange} />);
    await userEvent.click(trigger("First question"));
    await userEvent.click(trigger("Second question"));
    expect(onValueChange).toHaveBeenNthCalledWith(1, ["one"]);
    expect(onValueChange).toHaveBeenNthCalledWith(2, ["one", "two"]);
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [value, setValue] = useState<string[]>([]);
      return (
        <>
          <Example value={value} onValueChange={() => undefined} />
          <button type="button" onClick={() => setValue(["two"])}>
            Open second
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(trigger("First question"));
    expect(expanded("First question")).toBe("false");
    await userEvent.click(trigger("Open second"));
    expect(expanded("Second question")).toBe("true");
  });

  it("does not open a disabled item", async () => {
    render(<Example />);
    await userEvent.click(trigger("Third question"));
    expect(expanded("Third question")).toBe("false");
  });

  it("exposes the variant as a hook", () => {
    const { container } = render(<Example variant="card" />);
    expect(container.querySelector('[data-slot="accordion"]')?.getAttribute("data-variant")).toBe(
      "card",
    );
  });
});

describe("keyboard", () => {
  it("opens and closes the focused item with Enter and Space", async () => {
    render(<Example />);
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger("First question"));
    await userEvent.keyboard("{Enter}");
    expect(expanded("First question")).toBe("true");
    await userEvent.keyboard(" ");
    expect(expanded("First question")).toBe("false");
  });

  it("walks the triggers with Tab and skips the disabled one", async () => {
    render(<Example />);
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger("Second question"));
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });
});

describe("axe", () => {
  it("has no violations with one item open", async () => {
    const { container } = render(<Example defaultValue={["one"]} />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a trigger without a name, proving the check can fail", async () => {
    const { container } = render(
      <Accordion>
        <AccordionItem value="x">
          <AccordionTrigger aria-label="" />
          <AccordionPanel>Body</AccordionPanel>
        </AccordionItem>
      </Accordion>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
