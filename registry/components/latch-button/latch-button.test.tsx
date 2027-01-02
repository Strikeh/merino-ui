import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { TooltipProvider } from "../tooltip/tooltip";
import { LatchButton, type LatchButtonProps } from "./latch-button";

// Intent source: the approved Latch button plan: six states; the label changes at the press and
// onPressedChange follows the save; Undo holds a change 5 s before sending, on release by default;
// leaving sends a held change and drops a waiting one; a try that fails offline waits and is sent once;
// Try again stays and Escape puts the saved state back; "Unfollow" only after the pointer returned;
// every result announced once with the subject; no aria-pressed; reduced motion counts down.
describeContract({
  slot: "latch-button",
  render: (props) => (
    <LatchButton pressedLabel="Following" onAction={() => Promise.resolve()} {...props}>
      Follow
    </LatchButton>
  ),
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

async function click(element: HTMLElement): Promise<void> {
  await act(async () => {
    fireEvent.click(element);
    await Promise.resolve();
  });
}

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

function setLine(up: boolean): void {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(up);
}

function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function Follow(props: Partial<LatchButtonProps>) {
  return (
    <LatchButton
      subject="Noor Haddad"
      pressedLabel="Following"
      releaseLabel="Unfollow"
      onAction={() => Promise.resolve()}
      {...props}
    >
      Follow
    </LatchButton>
  );
}

const button = () => screen.getByRole("button");
const named = (name: string) => screen.getByRole("button", { name });
const state = () => button().dataset["state"];
const spoken = () => screen.getByRole("status").textContent;
const shownMark = () =>
  document.querySelector<HTMLElement>('[data-mark][data-active="true"]')?.dataset["mark"];

describe("interaction", () => {
  it("changes the label at the press but reports the change only after it is saved", async () => {
    const task = deferred();
    const onAction = vi.fn(() => task.promise);
    const onPressedChange = vi.fn();
    render(<Follow onAction={onAction} onPressedChange={onPressedChange} />);
    await click(named("Follow Noor Haddad"));
    expect(named("Following Noor Haddad").dataset["state"]).toBe("saving");
    expect(button().getAttribute("aria-busy")).toBe("true");
    expect(button().getAttribute("aria-disabled")).toBe("true");
    expect(shownMark()).toBe("dot");
    wait(299);
    expect(shownMark()).toBe("dot");
    wait(1);
    expect(shownMark()).toBe("spinner");
    await click(button());
    expect(onAction.mock.calls).toEqual([[true]]);
    expect(onPressedChange).not.toHaveBeenCalled();
    await act(async () => {
      task.resolve();
      await Promise.resolve();
    });
    expect(state()).toBe("on");
    expect(shownMark()).toBe("on");
    expect(button().hasAttribute("aria-busy")).toBe(false);
    expect(button().hasAttribute("aria-pressed")).toBe(false);
    expect(onPressedChange.mock.calls).toEqual([[true]]);
    expect(spoken()).toBe("Following Noor Haddad.");
  });

  it("holds Unfollow for 5 s before it sends it, once", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(<Follow defaultPressed onAction={onAction} />);
    await click(button());
    expect(state()).toBe("undo");
    expect(named("Undo Noor Haddad")).toBeTruthy();
    expect(spoken()).toBe("Unfollow Noor Haddad in 5 seconds. Press again to undo.");
    wait(4999);
    expect(onAction).not.toHaveBeenCalled();
    wait(1);
    await settle();
    expect(onAction.mock.calls).toEqual([[false]]);
    expect(state()).toBe("off");
    expect(spoken()).toBe("Noor Haddad: no longer following.");
    wait(20000);
    expect(onAction.mock.calls).toHaveLength(1);
  });

  it("sends nothing after Undo, and stays on", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(<Follow defaultPressed onAction={onAction} />);
    await click(button());
    await click(button());
    wait(20000);
    expect(onAction).not.toHaveBeenCalled();
    expect(state()).toBe("on");
    expect(spoken()).toBe("Still following Noor Haddad.");
  });

  it("holds the press itself with undo press, and the time is undoFor", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(<Follow undo="press" undoFor={3000} onAction={onAction} />);
    await click(button());
    expect(state()).toBe("undo");
    wait(2999);
    expect(onAction).not.toHaveBeenCalled();
    wait(1);
    await settle();
    expect(onAction.mock.calls).toEqual([[true]]);
  });

  it("sends both ways at once with undo none", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(<Follow undo="none" onAction={onAction} />);
    await click(button());
    await click(button());
    expect(onAction.mock.calls).toEqual([[true], [false]]);
  });

  it("sends a held change once when the page is left", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(<Follow defaultPressed onAction={onAction} />);
    await click(button());
    act(() => void window.dispatchEvent(new Event("pagehide")));
    await settle();
    wait(20000);
    expect(onAction.mock.calls).toEqual([[false]]);
  });

  it("sends a held change once when it unmounts, and still reports it", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    const onPressedChange = vi.fn();
    const { unmount } = render(
      <Follow defaultPressed onAction={onAction} onPressedChange={onPressedChange} />,
    );
    await click(button());
    unmount();
    await settle();
    wait(20000);
    expect(onAction.mock.calls).toEqual([[false]]);
    expect(onPressedChange.mock.calls).toEqual([[false]]);
  });

  it("keeps the saved state after a failure and sends the same change on a retry", async () => {
    const onAction = vi
      .fn<(next: boolean) => Promise<unknown>>()
      .mockRejectedValueOnce(new Error("503"))
      .mockResolvedValueOnce(undefined);
    const onPressedChange = vi.fn();
    render(<Follow onAction={onAction} onPressedChange={onPressedChange} />);
    await click(button());
    expect(state()).toBe("failed");
    expect(spoken()).toBe(
      "Could not follow Noor Haddad. Press to try again, or Escape to leave it.",
    );
    expect(onPressedChange).not.toHaveBeenCalled();
    wait(60000);
    expect(named("Try again Noor Haddad")).toBeTruthy();
    await click(button());
    expect(onAction.mock.calls).toEqual([[true], [true]]);
    expect(state()).toBe("on");
  });

  it("puts the saved state back on Escape after a failure, sending nothing", async () => {
    const onAction = vi.fn(() => Promise.reject(new Error("503")));
    render(<Follow onAction={onAction} />);
    await click(button());
    fireEvent.keyDown(button(), { key: "Escape" });
    expect(state()).toBe("off");
    expect(onAction.mock.calls).toHaveLength(1);
  });

  it("waits when a try fails offline and sends it once when the connection returns", async () => {
    setLine(false);
    const onAction = vi
      .fn<(next: boolean) => Promise<unknown>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(undefined);
    render(<Follow onAction={onAction} />);
    await click(button());
    expect(onAction.mock.calls).toEqual([[true]]);
    expect(state()).toBe("waiting");
    expect(named("Waiting Noor Haddad")).toBeTruthy();
    expect(spoken()).toBe(
      "Noor Haddad: no connection. This is sent as soon as you are back online. Press to take it back.",
    );
    setLine(true);
    await act(async () => {
      window.dispatchEvent(new Event("online"));
      window.dispatchEvent(new Event("online"));
      await Promise.resolve();
    });
    expect(onAction.mock.calls).toEqual([[true], [true]]);
    expect(state()).toBe("on");
  });

  it("sends nothing when a waiting change is pressed or left", async () => {
    setLine(false);
    const onAction = vi.fn(() => Promise.reject(new Error("offline")));
    const { unmount } = render(<Follow onAction={onAction} />);
    await click(button());
    await click(button());
    expect(state()).toBe("off");
    expect(spoken()).toBe("Noor Haddad: nothing was sent.");
    await click(button());
    unmount();
    act(() => void window.dispatchEvent(new Event("online")));
    expect(onAction.mock.calls).toHaveLength(2);
  });

  it("goes by the online prop, not the browser, when the app gives one", async () => {
    const onAction = vi
      .fn<(next: boolean) => Promise<unknown>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(undefined);
    const { rerender } = render(<Follow online={false} onAction={onAction} />);
    await click(button());
    expect(state()).toBe("waiting");
    act(() => void window.dispatchEvent(new Event("online")));
    expect(onAction.mock.calls).toHaveLength(1);
    await act(async () => {
      rerender(<Follow online onAction={onAction} />);
      await Promise.resolve();
    });
    expect(onAction.mock.calls).toHaveLength(2);
    expect(state()).toBe("on");
  });

  it("ends a held change without sending it when the saved state changes from outside", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    const { rerender } = render(<Follow pressed onAction={onAction} />);
    await click(button());
    rerender(<Follow pressed={false} onAction={onAction} />);
    expect(state()).toBe("off");
    wait(20000);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("ends a waiting change without sending it when the saved state changes from outside", async () => {
    setLine(false);
    const onAction = vi.fn(() => Promise.reject(new Error("offline")));
    const { rerender } = render(<Follow pressed={false} onAction={onAction} />);
    await click(button());
    rerender(<Follow pressed onAction={onAction} />);
    expect(state()).toBe("on");
    act(() => void window.dispatchEvent(new Event("online")));
    expect(onAction.mock.calls).toHaveLength(1);
  });

  it("stays on the parent's value while controlled", async () => {
    render(<Follow pressed={false} />);
    await click(button());
    expect(state()).toBe("off");
  });

  it("follows a parent that keeps the value", async () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <>
          <Follow pressed={on} onPressedChange={setOn} />
          <output>{String(on)}</output>
        </>
      );
    }
    const { container } = render(<Controlled />);
    await click(button());
    expect(container.querySelector("output")?.textContent).toBe("true");
    expect(state()).toBe("on");
  });

  it("stays on once it is final, and says so on another press", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(<Follow final onAction={onAction} />);
    await click(button());
    await click(button());
    expect(onAction.mock.calls).toHaveLength(1);
    expect(state()).toBe("on");
    expect(button().getAttribute("aria-disabled")).toBe("true");
    expect(button().hasAttribute("disabled")).toBe(false);
    expect(spoken()).toBe("Noor Haddad: already following.");
  });

  it("offers Unfollow only after the pointer has left and come back", async () => {
    render(<Follow />);
    const enter = () => fireEvent.pointerEnter(button(), { pointerType: "mouse" });
    enter();
    await click(button());
    expect(named("Following Noor Haddad")).toBeTruthy();
    enter();
    expect(named("Following Noor Haddad")).toBeTruthy();
    fireEvent.pointerLeave(button(), { pointerType: "mouse" });
    enter();
    expect(named("Unfollow Noor Haddad")).toBeTruthy();
    expect(shownMark()).toBe("release");
    fireEvent.pointerLeave(button(), { pointerType: "mouse" });
    expect(named("Following Noor Haddad")).toBeTruthy();
  });

  it("does not offer Unfollow to a touch", () => {
    render(<Follow defaultPressed />);
    fireEvent.pointerEnter(button(), { pointerType: "touch" });
    expect(named("Following Noor Haddad")).toBeTruthy();
  });

  it("counts down instead of running a tint with reduced motion", async () => {
    render(
      <div data-motion="reduced">
        <Follow defaultPressed />
      </div>,
    );
    await click(button());
    const count = () => document.querySelector('[data-slot="latch-button-count"]')?.textContent;
    expect(count()).toBe("5");
    wait(1000);
    expect(count()).toBe("4");
    expect(document.querySelector('[data-slot="latch-button-tint"]')).toBeNull();
  });

  it("runs a tint and shows no number with full motion", async () => {
    render(<Follow defaultPressed />);
    await click(button());
    expect(document.querySelector('[data-slot="latch-button-tint"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="latch-button-count"]')).toBeNull();
  });

  it("names an icon-only button by its label and subject through the states", async () => {
    render(
      <TooltipProvider>
        <Follow iconOnly />
      </TooltipProvider>,
    );
    await click(named("Follow Noor Haddad"));
    expect(named("Following Noor Haddad").dataset["slot"]).toBe("latch-button");
  });
});

describe("keyboard", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("presses with Enter and Space, shows Unfollow to a returning focus and keeps focus", async () => {
    const onAction = vi.fn(() => Promise.resolve());
    render(
      <>
        <Follow onAction={onAction} undo="none" />
        <button type="button">Next</button>
      </>,
    );
    const user = userEvent.setup();
    await user.tab();
    const latch = document.activeElement as HTMLElement;
    await user.keyboard("{Enter}");
    expect(latch.textContent).toContain("Following");
    await waitFor(() => expect(latch.dataset["state"]).toBe("on"));
    expect(screen.getByRole("button", { name: "Following Noor Haddad" })).toBe(latch);
    await user.tab();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Unfollow Noor Haddad" })).toBe(latch);
    await user.keyboard(" ");
    expect(onAction.mock.calls).toEqual([[true], [false]]);
    expect(document.activeElement).toBe(latch);
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <Follow disabled />
        <button type="button">Next</button>
      </>,
    );
    await userEvent.setup().tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
  });
});

describe("axe", () => {
  async function violations(container: HTMLElement): Promise<string[]> {
    vi.useRealTimers();
    try {
      return await axeViolations(container);
    } finally {
      vi.useFakeTimers();
    }
  }

  it("has no violations in any state", async () => {
    const task = deferred();
    const { container } = render(<Follow defaultPressed onAction={() => task.promise} />);
    expect(await violations(container)).toEqual([]);
    await click(button());
    expect(await violations(container)).toEqual([]);
    // axe ran on the real clock, which dropped the held change's timer; leaving sends it.
    act(() => void window.dispatchEvent(new Event("pagehide")));
    expect(state()).toBe("saving");
    expect(await violations(container)).toEqual([]);
    await act(async () => {
      task.reject(new Error("x"));
      await Promise.resolve();
    });
    expect(state()).toBe("failed");
    expect(await violations(container)).toEqual([]);
    setLine(false);
    await click(button());
    await settle();
    expect(state()).toBe("waiting");
    expect(await violations(container)).toEqual([]);
  });

  it("flags an icon-only button with no label or subject, proving the check can fail", async () => {
    const { container } = render(
      <TooltipProvider>
        <LatchButton iconOnly pressedLabel="" onAction={() => Promise.resolve()}>
          {""}
        </LatchButton>
      </TooltipProvider>,
    );
    expect((await violations(container)).join()).toContain("button-name");
  });
});
