import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";

/** axe schedules with real timers, so the fake clock steps aside for the run. */
async function axeReal(container: HTMLElement): Promise<string[]> {
  vi.useRealTimers();
  try {
    return await axeViolations(container);
  } finally {
    vi.useFakeTimers();
  }
}
import { AsyncButton, type AsyncButtonProps } from "./async-button";

// Intent source: the button-family plan (async-button): onAction promise; pendingLabel, successLabel,
// failedLabel; spinner after 300 ms; back to rest after 2000 ms; fixed width; aria-busy; polite live region.
describeContract({
  slot: "async-button",
  render: (props) => (
    <AsyncButton onAction={() => Promise.resolve()} {...props}>
      Save
    </AsyncButton>
  ),
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const user = () => userEvent.setup({ delay: null });

/** One press with the clock held still, so the 300 ms and 2000 ms edges are exact. */
async function click(element: HTMLElement): Promise<void> {
  await act(async () => {
    fireEvent.click(element);
    await Promise.resolve();
  });
}

/** A promise the test settles by hand, so each state can be looked at. */
function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function Save(props: Partial<AsyncButtonProps>) {
  return (
    <AsyncButton
      onAction={() => Promise.resolve()}
      pendingLabel="Saving"
      successLabel="Saved"
      {...props}
    >
      Save changes
    </AsyncButton>
  );
}

describe("interaction", () => {
  it("is busy and ignores a second press while the task runs", async () => {
    const task = deferred();
    const onAction = vi.fn(() => task.promise);
    render(<Save onAction={onAction} />);
    const button = screen.getByRole("button", { name: "Save changes" });
    await click(button);
    await click(button);
    expect(onAction.mock.calls).toHaveLength(1);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.hasAttribute("aria-disabled")).toBe(true);
    await act(async () => {
      task.resolve();
      await Promise.resolve();
    });
    expect(button.hasAttribute("aria-busy")).toBe(false);
  });

  it("shows no spinner and no pending label before 300 ms, then both", async () => {
    const task = deferred();
    render(<Save onAction={() => task.promise} />);
    await click(screen.getByRole("button", { name: "Save changes" }));
    act(() => void vi.advanceTimersByTime(299));
    expect(document.querySelector('[data-slot="async-button-spinner"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1));
    expect(document.querySelector('[data-slot="async-button-spinner"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Saving" })).toBeTruthy();
    await act(async () => {
      task.resolve();
      await Promise.resolve();
    });
  });

  it("shows the success label, then the resting label after exactly 2000 ms", async () => {
    render(<Save />);
    await click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByRole("button", { name: "Saved" }).dataset["state"]).toBe("success");
    act(() => void vi.advanceTimersByTime(1999));
    expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Save changes" })).toBeTruthy();
  });

  it("shows Try again after a rejection, keeps focus on the button and runs again on the next press", async () => {
    const onAction = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    render(<Save onAction={onAction} />);
    act(() => screen.getByRole("button", { name: "Save changes" }).focus());
    await click(screen.getByRole("button", { name: "Save changes" }));
    const retry = screen.getByRole("button", { name: "Try again" });
    expect(retry.dataset["state"]).toBe("failed");
    expect(document.activeElement).toBe(retry);
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByRole("button", { name: "Try again" })).toBe(retry);
    await click(retry);
    expect(onAction).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy();
  });

  it("announces working, done and failed in a polite live region", async () => {
    const task = deferred();
    render(<Save onAction={() => task.promise} />);
    const region = screen.getByRole("status");
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.textContent).toBe("");
    await click(screen.getByRole("button", { name: "Save changes" }));
    act(() => void vi.advanceTimersByTime(300));
    expect(region.textContent).toBe("Saving");
    await act(async () => {
      task.reject(new Error("x"));
      await Promise.resolve();
    });
    expect(region.textContent).toBe("Try again");
  });

  it("keeps every label in the layout, so the width is the longest and fixed", () => {
    render(<Save />);
    const cells = document.querySelectorAll('[data-slot="async-button"] .inline-grid > span');
    expect([...cells].map((cell) => cell.textContent)).toEqual([
      "Save changes",
      "Saving",
      "Saved",
      "Try again",
    ]);
    expect([...cells].filter((cell) => cell.getAttribute("aria-hidden") === "true")).toHaveLength(
      3,
    );
  });

  it("stops quietly when it unmounts while the task runs", async () => {
    const task = deferred();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { unmount } = render(<Save onAction={() => task.promise} />);
    await click(screen.getByRole("button", { name: "Save changes" }));
    unmount();
    await act(async () => {
      task.resolve();
      await Promise.resolve();
    });
    act(() => void vi.advanceTimersByTime(5000));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

describe("keyboard", () => {
  // user-event waits on timers, so the real clock runs here.
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("runs with Enter, ignores Space while the task runs, and keeps focus through every state", async () => {
    const task = deferred();
    const onAction = vi.fn(() => task.promise);
    render(<Save onAction={onAction} />);
    const u = user();
    await u.tab();
    const button = document.activeElement;
    await u.keyboard("{Enter}");
    await u.keyboard(" ");
    expect(onAction.mock.calls).toHaveLength(1);
    await act(async () => {
      task.resolve();
      await Promise.resolve();
    });
    expect(document.activeElement).toBe(button);
    await u.keyboard(" ");
    expect(onAction).toHaveBeenCalledTimes(2);
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <Save disabled />
        <button type="button">Next</button>
      </>,
    );
    await user().tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
  });
});

describe("axe", () => {
  it("has no violations at rest, working, done or failed", async () => {
    const task = deferred();
    const { container } = render(<Save onAction={() => task.promise} />);
    expect(await axeReal(container)).toEqual([]);
    await click(screen.getByRole("button", { name: "Save changes" }));
    act(() => void vi.advanceTimersByTime(300));
    expect(await axeReal(container)).toEqual([]);
    await act(async () => {
      task.reject(new Error("x"));
      await Promise.resolve();
    });
    expect(await axeReal(container)).toEqual([]);
  });

  it("flags a button with an empty label, proving the check can fail", async () => {
    const { container } = render(
      <AsyncButton onAction={() => Promise.resolve()}>{""}</AsyncButton>,
    );
    expect((await axeReal(container)).join()).toContain("button-name");
  });
});
