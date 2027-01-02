import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { UiProvider } from "@merino-ui/core";
import { Button } from "./components/button/button";
import { Combobox } from "./components/combobox/combobox";
import { DatePicker } from "./components/date-picker/date-picker";
import { Dialog, DialogContent, DialogTitle } from "./components/dialog/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "./components/drawer/drawer";

// Intent: every word an item says or shows by itself can be set by the app that uses it, so an app in
// Dutch or Arabic has no English in it, seen or only heard. registry:check finds a word without a prop;
// these tests follow the words an app gives to where a person meets them.

describe("an app in Dutch", () => {
  it("names the calendar of a date picker, the arrows inside it and what a wrong date brings", async () => {
    render(
      <DatePicker
        label="Vertrek"
        locale="nl-NL"
        labels={{
          openCalendar: "Kalender openen",
          chooseDate: "Kies een datum",
          calendar: "Kalender",
          previousMonth: "Vorige maand",
          nextMonth: "Volgende maand",
          notADate: () => "Dit is geen datum.",
        }}
      />,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Vertrek" }), "morgen");
    await userEvent.tab();
    expect(screen.getByText("Dit is geen datum.")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Kalender openen" }));
    const panel = within(await screen.findByRole("dialog", { name: "Kies een datum" }));
    expect(panel.getByRole("button", { name: "Vorige maand" })).toBeTruthy();
    expect(panel.getByRole("button", { name: "Volgende maand" })).toBeTruthy();
  });

  it("names the close button of a dialog and of a drawer", async () => {
    const { unmount } = render(
      <Dialog defaultOpen>
        <DialogContent closeLabel="Sluiten">
          <DialogTitle>Rit wijzigen</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(await screen.findByRole("button", { name: "Sluiten" })).toBeTruthy();
    unmount();

    render(
      <Drawer defaultOpen>
        <DrawerContent closeLabel="Sluiten">
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    expect(await screen.findByRole("button", { name: "Sluiten" })).toBeTruthy();
  });

  it("names the arrow of a combobox", () => {
    render(
      <Combobox
        label="Station"
        options={[{ value: "gent", label: "Gent" }]}
        showOptionsLabel="Stations tonen"
      />,
    );
    expect(screen.getByRole("button", { name: "Stations tonen" })).toBeTruthy();
  });
});

describe("an app in German", () => {
  it("names the keys of a shortcut once, for every item under the provider", () => {
    render(
      <UiProvider keyNames={{ ctrl: "Strg", delete: "Entf" }}>
        <Button shortcut="Ctrl Delete">Leeren</Button>
      </UiProvider>,
    );
    expect(screen.getByRole("button").textContent).toBe("LeerenStrg Entf");
  });
});
