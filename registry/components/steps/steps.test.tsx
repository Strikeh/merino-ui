import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Steps } from "./steps";

// Intent (feedback set: spinner, meter, banner, steps and upgrades): numbered steps with done, current (aria-current="step") and next;
// done steps can link back.

const setup = [
  { label: "Account", href: "/setup/account" },
  { label: "Workspace", href: "/setup/workspace" },
  { label: "Invite team", href: "/setup/invite" },
];

describeContract({
  slot: "steps",
  render: (props) => <Steps steps={setup} current={1} {...props} />,
});

describe("interaction", () => {
  it("marks steps before current as done, current with aria-current=step, and the rest as next", () => {
    render(<Steps steps={setup} current={1} />);
    const items = within(screen.getByRole("navigation", { name: "Progress" })).getAllByRole(
      "listitem",
    );
    expect(items.map((item) => item.dataset["state"])).toEqual(["done", "current", "next"]);
    expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([null, "step", null]);
  });

  it("links only done steps back, reading them as done", () => {
    render(<Steps steps={setup} current={1} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("/setup/account");
    expect(links[0]?.textContent).toBe("Account, done");
  });

  it("numbers steps that are not done and shows descriptions", () => {
    render(
      <Steps
        current={0}
        steps={[
          { label: "Client", description: "Acme Studio" },
          { label: "Line items", description: "3 items" },
        ]}
      />,
    );
    const markers = [...document.querySelectorAll('[data-slot="steps-marker"]')].map(
      (marker) => marker.textContent,
    );
    expect(markers).toEqual(["1", "2"]);
    expect(screen.getByText("3 items")).toBeTruthy();
  });

  it("follows a new current from the parent", () => {
    const { rerender } = render(<Steps steps={setup} current={0} />);
    rerender(<Steps steps={setup} current={2} />);
    const states = [...document.querySelectorAll<HTMLElement>('[data-slot="steps-item"]')].map(
      (item) => item.dataset["state"],
    );
    expect(states).toEqual(["done", "done", "current"]);
  });

  it("exposes its orientation as a hook with horizontal as the default", () => {
    const { rerender } = render(<Steps steps={setup} current={0} />);
    expect(screen.getByRole("navigation").dataset["orientation"]).toBe("horizontal");
    rerender(<Steps steps={setup} current={0} orientation="vertical" />);
    expect(screen.getByRole("navigation").dataset["orientation"]).toBe("vertical");
  });

  it("reads a custom done label", () => {
    render(<Steps steps={setup} current={1} doneLabel="afgerond" />);
    expect(screen.getByRole("link").textContent).toBe("Account, afgerond");
  });
});

describe("keyboard", () => {
  it("tabs through done step links only", async () => {
    render(
      <>
        <Steps steps={setup} current={2} />
        <button type="button">Continue</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Account, done");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Workspace, done");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Continue");
  });
});

describe("axe", () => {
  it("has no violations in either orientation", async () => {
    const { container } = render(
      <div>
        <Steps steps={setup} current={1} label="Workspace setup" />
        <Steps steps={setup} current={2} orientation="vertical" label="Invoice" />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags two steps landmarks with the same name, proving the check can fail", async () => {
    const { container } = render(
      <div>
        <Steps steps={setup} current={1} />
        <Steps steps={setup} current={2} />
      </div>,
    );
    expect((await axeViolations(container)).join()).toContain("landmark-unique");
  });
});
