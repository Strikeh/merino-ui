import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

describeContract({
  slot: "choice-cards",
  render: (props) => (
    <ChoiceCards legend="Plan" {...props}>
      <ChoiceCard value="solo" title="Solo" />
    </ChoiceCards>
  ),
});

function Plans(props: { onValueChange?: (value: string) => void }) {
  return (
    <ChoiceCards legend="Plan" defaultValue="team" {...props}>
      <ChoiceCard value="solo" title="Solo" hint="For one person." price="€9 / month" />
      <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
      <ChoiceCard value="legacy" title="Legacy" disabled />
    </ChoiceCards>
  );
}

describe("interaction", () => {
  it("names each card by its title and describes it with the hint and price", () => {
    render(<Plans />);
    const solo = screen.getByRole("radio", { name: "Solo" });
    const ids = solo.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(ids).toContain(screen.getByText("For one person.").id);
    expect(ids).toContain(screen.getByText("€9 / month").id);
  });

  it("names the group by its legend", () => {
    render(<Plans />);
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
  });

  it("chooses one card at a time and reports the value", async () => {
    const onValueChange = vi.fn();
    render(<Plans onValueChange={onValueChange} />);
    expect(screen.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("true");
    await userEvent.click(screen.getByRole("radio", { name: "Solo" }));
    expect(screen.getByRole("radio", { name: "Solo" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("false");
    expect(onValueChange).toHaveBeenLastCalledWith("solo");
  });

  it("does not choose a disabled card", async () => {
    render(<Plans />);
    await userEvent.click(screen.getByRole("radio", { name: "Legacy" }));
    expect(screen.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("true");
  });

  it("chooses any number of cards as checkboxes and reports the list", async () => {
    const onValueChange = vi.fn();
    render(
      <ChoiceCards type="checkbox" legend="Add-ons" onValueChange={onValueChange}>
        <ChoiceCard value="backup" title="Backups" price="€5" />
        <ChoiceCard value="sso" title="Single sign-on" price="€12" />
      </ChoiceCards>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Backups" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Single sign-on" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["backup", "sso"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Backups" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["sso"]);
  });

  it("works controlled: the parent owns the value", async () => {
    function Controlled() {
      const [value, setValue] = useState("solo");
      return (
        <ChoiceCards legend="Plan" value={value} onValueChange={() => setValue("solo")}>
          <ChoiceCard value="solo" title="Solo" />
          <ChoiceCard value="team" title="Team" />
        </ChoiceCards>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("radio", { name: "Team" }));
    expect(screen.getByRole("radio", { name: "Solo" }).getAttribute("aria-checked")).toBe("true");
  });

  it("links an error to the group and marks it invalid", () => {
    render(
      <ChoiceCards type="checkbox" legend="Add-ons" error="Pick at least one.">
        <ChoiceCard value="backup" title="Backups" />
      </ChoiceCards>,
    );
    const group = screen.getByRole("group", { name: "Add-ons" });
    expect(group.getAttribute("data-state")).toBe("invalid");
    expect(group.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByText("Pick at least one.").id,
    );
  });
});

describe("keyboard", () => {
  it("makes the radio cards one tab stop and moves the choice with the arrow keys", async () => {
    render(
      <>
        <Plans />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Team" }));
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Solo" }));
    expect(screen.getByRole("radio", { name: "Solo" }).getAttribute("aria-checked")).toBe("true");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("toggles a checkbox card with Space and tabs between cards", async () => {
    render(
      <ChoiceCards type="checkbox" legend="Add-ons">
        <ChoiceCard value="backup" title="Backups" />
        <ChoiceCard value="sso" title="Single sign-on" />
      </ChoiceCards>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Backups" }));
    await userEvent.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Backups" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Single sign-on" }));
  });
});

// Intent: in a right-to-left list the second card stands to the left of the first, so Arrow Left goes on
// to it. Three cards, because with two both keys end on the other one.
it("moves the choice the way the arrow points in a right-to-left list", async () => {
  render(
    <ChoiceCards legend="Plan" columns={3} defaultValue="team">
      <ChoiceCard value="solo" title="Solo" />
      <ChoiceCard value="team" title="Team" />
      <ChoiceCard value="scale" title="Scale" />
    </ChoiceCards>,
  );
  screen.getByRole("radiogroup").dir = "rtl";
  await act(() => Promise.resolve());
  await userEvent.tab();
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Scale" }));
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Solo" }));
});

describe("axe", () => {
  it("has no violations for radio cards, checkbox cards, an error and a disabled card", async () => {
    const { container } = render(
      <div>
        <Plans />
        <ChoiceCards type="checkbox" legend="Add-ons" error="Pick at least one." columns={2}>
          <ChoiceCard value="backup" title="Backups" hint="Daily, kept 30 days." />
          <ChoiceCard value="sso" title="Single sign-on" disabled />
        </ChoiceCards>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a radio group with no name, proving the check can fail", async () => {
    const { container } = render(
      <div role="radiogroup">
        <div role="radio" aria-checked="false" tabIndex={0} />
      </div>,
    );
    expect((await axeViolations(container)).join()).toContain("aria-");
  });
});
