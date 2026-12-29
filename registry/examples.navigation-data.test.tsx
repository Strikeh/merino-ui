import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Example as BannerOffline } from "./components/banner/offline.example";
import { Example as IndicatorRead } from "./components/indicator/clears-on-read.example";
import { Example as TooltipDisabled } from "./components/tooltip/disabled-reason.example";
import { Example as TableActions } from "./components/table/row-actions.example";
import { Example as TagField } from "./components/tag/in-field.example";
import { Example as TreeLazy } from "./components/tree-view/lazy.example";
import { Example as PhoneHeader } from "./components/on-this-page/phone-header.example";

// Intent (more examples for the feedback, data and navigation pieces): each example that reacts to a
// person does what its note says.
afterEach(() => vi.useRealTimers());

describe("examples of the feedback, data and navigation pieces", () => {
  it("the offline banner leaves when Retry now reconnects, and returns when the connection drops", async () => {
    render(<BannerOffline />);
    expect(screen.queryByRole("button", { name: /dismiss/i })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Retry now" }));
    expect(screen.queryByRole("region", { name: "Announcement" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Drop the connection" }));
    expect(screen.getByRole("region", { name: "Announcement" })).toBeTruthy();
  });

  it("opening the notifications hides the count, and a new one shows 1", async () => {
    render(<IndicatorRead />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(screen.queryByText(/unread notifications/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Receive a notification" }));
    expect(screen.getByText("1 unread notifications")).toBeTruthy();
  });

  it("the disabled button takes focus and then shows why it is disabled", async () => {
    render(<TooltipDisabled />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Send invoice" }));
    expect((await screen.findByRole("tooltip")).textContent).toBe("Add a client email first");
  });

  it("the row menu removes the row it is named for", async () => {
    render(<TableActions />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Lumen Studio" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));
    expect(screen.queryByRole("cell", { name: "Lumen Studio" })).toBeNull();
    expect(screen.getByRole("cell", { name: "Northwind Traders" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Removed Lumen Studio.");
  });

  it("Enter adds an address, and removing one returns focus to the field", async () => {
    render(<TagField />);
    const field = screen.getByRole("textbox", { name: "Send a copy to" });
    await userEvent.type(field, "lise@studio.be{Enter}");
    expect(screen.getByRole("button", { name: "Remove lise@studio.be" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remove tom@studio.be" }));
    expect(screen.queryByText("tom@studio.be")).toBeNull();
    expect(field).toBe(document.activeElement);
  });

  it("the folder shows a spinner on first opening, then its files", () => {
    vi.useFakeTimers();
    render(<TreeLazy />);
    fireEvent.click(screen.getByRole("button", { name: "2025 invoices" }));
    expect(screen.getByText("Loading files")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1200));
    expect(screen.queryByText("Loading files")).toBeNull();
    expect(screen.getByRole("button", { name: "INV-0872.pdf" })).toBeTruthy();
  });

  it("picking a section in the phone header names it there and closes the list", async () => {
    render(<PhoneHeader />);
    const header = screen.getByRole("button", { name: "Before you start" });
    await userEvent.click(header);
    await userEvent.click(screen.getByRole("link", { name: "Send a first invoice" }));
    expect(header.textContent).toBe("Send a first invoice");
    await waitFor(() => expect(header.getAttribute("aria-expanded")).toBe("false"));
  });
});
