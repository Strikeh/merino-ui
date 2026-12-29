import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Example as RadioRequired } from "./components/radio-group/required-choice.example";
import { Example as CheckboxForm } from "./components/checkbox/form-field.example";
import { Example as SelectForm } from "./components/select/grouped-form.example";
import { Example as DialogNoClose } from "./components/dialog/no-close-button.example";
import { Example as DrawerSheet } from "./components/drawer/bottom-sheet.example";
import { Example as DialogForm } from "./components/dialog/form.example";
import { Example as PopoverInfoTip } from "./components/popover/info-tip.example";
import { Example as AlertAction } from "./components/alert/with-action.example";
import { Example as AlertAfterSave } from "./components/alert/after-failed-save.example";
import { Example as AlertErrorSummary } from "./components/alert/error-summary.example";
import { Example as AccordionPageSearch } from "./components/accordion/page-search.example";
import { Example as CollapsibleShowMore } from "./components/collapsible/show-more-text.example";

// Intent (review of the examples change): form examples show what they submit, the radio example
// stays controlled from its first render, and the overlay examples do what their copy says.
afterEach(() => vi.restoreAllMocks());

describe("examples that react to a press", () => {
  it("the radio example flags a missing role, then clears the error on a pick, with no console warning", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const warnings = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<RadioRequired />);
    await userEvent.click(screen.getByRole("button", { name: "Invite Dana" }));
    expect(screen.getByText("Choose a role before inviting.")).toBeTruthy();
    await userEvent.click(screen.getByRole("radio", { name: "Editor" }));
    expect(screen.queryByText("Choose a role before inviting.")).toBeNull();
    expect(screen.getByText("Admins can manage billing.")).toBeTruthy();
    expect(errors.mock.calls).toEqual([]);
    expect(warnings.mock.calls).toEqual([]);
  });

  it("the checkbox form reports the topics it submitted", async () => {
    render(<CheckboxForm />);
    await userEvent.click(screen.getByRole("checkbox", { name: /Tutorials/ }));
    await userEvent.click(screen.getByRole("button", { name: "Save topics" }));
    expect(screen.getByRole("status").textContent).toBe("Submitted: releases, tutorials.");
  });

  it("the select form reports the time zone it submitted", async () => {
    render(<SelectForm />);
    await userEvent.click(screen.getByRole("button", { name: "Save time zone" }));
    expect(screen.getByRole("status").textContent).toBe("Submitted timezone=Europe/Lisbon.");
  });

  it("the dialog form refuses an invalid email in place, with the dialog still open, and reports a simulated invite for a valid one", async () => {
    render(<DialogForm />);
    await userEvent.click(screen.getByRole("button", { name: "Invite a teammate" }));
    const email = screen.getByLabelText("Work email");
    await userEvent.clear(email);
    await userEvent.type(email, "dana@@example.com");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(screen.getByText("Enter a valid work email.")).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
    await userEvent.clear(email);
    await userEvent.type(email, "dana@example.com");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(screen.getByRole("status").textContent).toBe(
      "Simulated invite for dana@example.com; nothing was sent.",
    );
    expect(screen.queryByLabelText("Work email")).toBeNull();
  });

  it("the dialog without a corner button reports the footer choice", async () => {
    render(<DialogNoClose />);
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Stay signed in" }));
    expect(screen.getByRole("status").textContent).toBe("Staying signed in.");
  });

  it("the bottom sheet's Copy link writes the sample link and closes the sheet", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<DrawerSheet />);
    await userEvent.click(screen.getByRole("button", { name: "Share link" }));
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith("https://example.com/reports/q1");
    expect(await screen.findByText("Link copied.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Copy link" })).toBeNull();
  });

  // Intent (round 4 examples): each new example does what its note says.
  it("the alert's Remind me later removes the alert and says when it comes back", async () => {
    render(<AlertAction />);
    expect(screen.getByRole("link", { name: "Update card" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remind me later" }));
    expect(screen.queryByText("Your card expires on 31 January")).toBeNull();
    expect(screen.getByText("We will remind you again in 7 days.")).toBeTruthy();
  });

  it("each problem in the error summary links to the field it names", () => {
    render(<AlertErrorSummary />);
    const target = (problem: string) =>
      document.querySelector(screen.getByRole("link", { name: problem }).getAttribute("href")!);
    expect(target("Enter the client's email address")).toBe(
      screen.getByRole("textbox", { name: "Client email" }),
    );
    expect(target("Choose a due date after the invoice date")).toBe(
      screen.getByRole("textbox", { name: "Due date" }),
    );
  });

  it("the failed save inserts a danger alert only after the press, and its close button removes it", async () => {
    render(<AlertAfterSave />);
    expect(screen.queryByRole("alert")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(screen.getByRole("alert").textContent).toContain("Your draft was not saved");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss save error" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("the page search accordion keeps closed answers in the page, hidden until found", () => {
    render(<AccordionPageSearch />);
    const answer = screen.getByText(/Each workspace may send 600 requests per minute/);
    const panel = answer.closest('[data-slot="accordion-panel"]');
    expect(panel?.getAttribute("hidden")).toBe("until-found");
  });

  it("the show more text stays readable while cut, and its button turns to Show less and back", async () => {
    render(<CollapsibleShowMore />);
    const text = screen.getByText(/groups stay under eight people/);
    expect(text.closest("[inert], [hidden]")).toBeNull();
    const showMore = screen.getByRole("button", { name: "Show more", expanded: false });
    await userEvent.click(showMore);
    await userEvent.click(screen.getByRole("button", { name: "Show less", expanded: true }));
    expect(screen.getByRole("button", { name: "Show more", expanded: false })).toBe(showMore);
  });

  it("the bottom sheet stays open and says so when the clipboard refuses", async () => {
    const writeText = vi.fn(() => Promise.reject(new Error("denied")));
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<DrawerSheet />);
    await userEvent.click(screen.getByRole("button", { name: "Share link" }));
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Could not copy");
    expect(screen.getByRole("button", { name: "Copy link" })).toBeTruthy();
    expect(screen.queryByText("Link copied.")).toBeNull();
  });

  // Intent (feedback set: spinner, meter, banner, steps and upgrades): Popover gains an info tip example that opens short help from an
  // icon beside a field label.
  it("the popover info tip opens its help from the icon by keyboard and by pointer", async () => {
    render(<PopoverInfoTip />);
    const trigger = screen.getByRole("button", { name: "About the billing email" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(
      await screen.findByText(
        "Invoices and receipts go to this address. It can differ from your sign-in email.",
      ),
    ).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });
});
