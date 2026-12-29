import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Button } from "../button/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  type CollapsibleProps,
} from "./collapsible";

function Example(props: Partial<CollapsibleProps>) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      <CollapsiblePanel>Retry failed uploads</CollapsiblePanel>
    </Collapsible>
  );
}

const toggle = () => screen.getByRole("button", { name: "Advanced options" });
const expanded = () => toggle().getAttribute("aria-expanded");
const panel = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="collapsible-panel"]');

describeContract({
  slot: "collapsible",
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("starts closed and opens on click", async () => {
    render(<Example />);
    expect(expanded()).toBe("false");
    await userEvent.click(toggle());
    expect(expanded()).toBe("true");
  });

  it("starts open with defaultOpen", () => {
    render(<Example defaultOpen />);
    expect(expanded()).toBe("true");
  });

  it("reports the new open state", async () => {
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await userEvent.click(toggle());
    await userEvent.click(toggle());
    expect(onOpenChange).toHaveBeenNthCalledWith(1, true);
    expect(onOpenChange).toHaveBeenNthCalledWith(2, false);
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Example open={open} onOpenChange={() => undefined} />
          <button type="button" onClick={() => setOpen(true)}>
            Open it
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(toggle());
    expect(expanded()).toBe("false");
    await userEvent.click(screen.getByRole("button", { name: "Open it" }));
    expect(expanded()).toBe("true");
  });

  it("keeps the closed panel in the page, folded and inert, and unfolds it when open", async () => {
    const { container } = render(<Example />);
    expect(panel(container)?.getAttribute("data-state")).toBe("closed");
    expect(panel(container)?.hasAttribute("inert")).toBe(true);
    await userEvent.click(toggle());
    expect(panel(container)?.getAttribute("data-state")).toBe("open");
    expect(panel(container)?.hasAttribute("inert")).toBe(false);
  });

  it("keeps clamped text readable while closed and cuts it with an ellipsis again once closed", async () => {
    const { container } = render(
      <Collapsible>
        <CollapsiblePanel clampLines={3}>A long story about a cabin</CollapsiblePanel>
        <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      </Collapsible>,
    );
    expect(panel(container)?.getAttribute("data-state")).toBe("closed");
    expect(panel(container)?.hasAttribute("inert")).toBe(false);
    expect(panel(container)?.hasAttribute("hidden")).toBe(false);
    expect(panel(container)?.hasAttribute("data-clamped")).toBe(true);
    expect(panel(container)?.style.getPropertyValue("--collapsible-lines")).toBe("3");
    await userEvent.click(toggle());
    expect(panel(container)?.getAttribute("data-state")).toBe("open");
    expect(panel(container)?.hasAttribute("data-clamped")).toBe(false);
    await userEvent.click(toggle());
    await waitFor(() => expect(panel(container)?.hasAttribute("data-clamped")).toBe(true));
    expect(panel(container)?.hasAttribute("hidden")).toBe(false);
  });

  it("gives a rendered control the trigger's behaviour and leaves its look alone", async () => {
    render(
      <Collapsible>
        <CollapsibleTrigger render={<Button variant="link" />}>Advanced options</CollapsibleTrigger>
        <CollapsiblePanel>Retry failed uploads</CollapsiblePanel>
      </Collapsible>,
    );
    expect(toggle().getAttribute("data-variant")).toBe("link");
    expect(toggle().getAttribute("data-slot")).toBe("collapsible-trigger");
    expect(toggle().querySelector("svg")).toBeNull();
    expect(toggle().classList.contains("text-accent-text")).toBe(true);
    await userEvent.click(toggle());
    expect(expanded()).toBe("true");
  });

  it("does not open when disabled", async () => {
    render(<Example disabled />);
    await userEvent.click(toggle());
    expect(expanded()).toBe("false");
  });
});

describe("keyboard", () => {
  it("opens and closes with Enter and Space", async () => {
    render(<Example />);
    await userEvent.tab();
    expect(document.activeElement).toBe(toggle());
    await userEvent.keyboard("{Enter}");
    expect(expanded()).toBe("true");
    await userEvent.keyboard(" ");
    expect(expanded()).toBe("false");
  });

  it("skips a disabled trigger with Tab", async () => {
    render(
      <>
        <Example disabled />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
  });
});

describe("axe", () => {
  it("has no violations open or closed", async () => {
    const closed = render(<Example />);
    expect(await axeViolations(closed.container)).toEqual([]);
    closed.unmount();
    const open = render(<Example defaultOpen />);
    expect(await axeViolations(open.container)).toEqual([]);
  });

  it("flags a trigger without a name, proving the check can fail", async () => {
    const { container } = render(
      <Collapsible>
        <CollapsibleTrigger aria-label="" />
        <CollapsiblePanel>Body</CollapsiblePanel>
      </Collapsible>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
