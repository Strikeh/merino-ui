import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Alert, AlertActions, AlertDescription, AlertTitle, type AlertTone } from "./alert";

describeContract({
  slot: "alert",
  render: (props) => (
    <Alert {...props}>
      <AlertTitle>Saved</AlertTitle>
    </Alert>
  ),
});

const tones: AlertTone[] = ["neutral", "info", "success", "warning", "danger"];

describe("interaction", () => {
  it.each([
    ["neutral", "status"],
    ["info", "status"],
    ["success", "status"],
    ["warning", "alert"],
    ["danger", "alert"],
  ] as const)("announces a %s alert as role %s", (tone, role) => {
    render(
      <Alert tone={tone}>
        <AlertTitle>Heads up</AlertTitle>
      </Alert>,
    );
    expect(screen.getByRole(role).dataset["tone"]).toBe(tone);
  });

  it("lets the caller override the role", () => {
    render(
      <Alert tone="danger" role="status">
        <AlertTitle>Quiet</AlertTitle>
      </Alert>,
    );
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("exposes the variant as a hook and defaults to subtle", () => {
    const { rerender } = render(<Alert>Text</Alert>);
    expect(screen.getByRole("status").dataset["variant"]).toBe("subtle");
    rerender(<Alert variant="outline">Text</Alert>);
    expect(screen.getByRole("status").dataset["variant"]).toBe("outline");
  });

  it("shows no close button unless onDismiss is given", () => {
    render(<Alert>Text</Alert>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("calls onDismiss from the close button and leaves unmounting to the parent", async () => {
    const onDismiss = vi.fn();
    render(<Alert onDismiss={onDismiss}>Text</Alert>);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toBeTruthy();
  });

  it("names the close button with dismissLabel", () => {
    render(
      <Alert onDismiss={() => undefined} dismissLabel="Close notice">
        Text
      </Alert>,
    );
    expect(screen.getByRole("button", { name: "Close notice" })).toBeTruthy();
  });

  it("hides the icon when icon is null and replaces it when given", () => {
    const { container, rerender } = render(<Alert tone="info">Text</Alert>);
    expect(container.querySelector('[data-slot="alert-icon"] svg')).not.toBeNull();
    rerender(
      <Alert tone="info" icon={null}>
        Text
      </Alert>,
    );
    expect(container.querySelector('[data-slot="alert-icon"]')).toBeNull();
    rerender(
      <Alert tone="info" icon={<b data-testid="mine" />}>
        Text
      </Alert>,
    );
    expect(screen.getByTestId("mine")).toBeTruthy();
  });

  it("renders title, description and actions in their slots", () => {
    const { container } = render(
      <Alert>
        <AlertTitle>T</AlertTitle>
        <AlertDescription>D</AlertDescription>
        <AlertActions>
          <button type="button">Go</button>
        </AlertActions>
      </Alert>,
    );
    for (const slot of ["alert-title", "alert-description", "alert-actions"]) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    }
  });
});

describe("keyboard", () => {
  it("reaches the close button with Tab after the actions and presses it with Enter and Space", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert onDismiss={onDismiss}>
        <AlertActions>
          <button type="button">Undo</button>
        </AlertActions>
      </Alert>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Undo" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Dismiss" }));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it("is not a tab stop without a button", async () => {
    render(<Alert>Text</Alert>);
    await userEvent.tab();
    expect(document.body).toBe(document.activeElement);
  });
});

describe("axe", () => {
  it("has no violations in any tone and variant, with and without dismiss", async () => {
    const { container } = render(
      <div>
        {tones.flatMap((tone) => [
          <Alert key={`${tone}-s`} tone={tone} onDismiss={() => undefined}>
            <AlertTitle>Title</AlertTitle>
            <AlertDescription>Description</AlertDescription>
          </Alert>,
          <Alert key={`${tone}-o`} tone={tone} variant="outline">
            <AlertTitle>Title</AlertTitle>
          </Alert>,
        ])}
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a close button with an empty name, proving the check can fail", async () => {
    const { container } = render(
      <Alert onDismiss={() => undefined} dismissLabel="">
        Text
      </Alert>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
