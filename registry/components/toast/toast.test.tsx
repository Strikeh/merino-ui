import { createRef, useEffect, useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { ToastProvider, useToast, type ToastApi, type ToastOptions } from "./toast";

function Trigger({ options, label = "Show" }: { options: ToastOptions; label?: string }) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.add(options)}>
      {label}
    </button>
  );
}

function setup(options: ToastOptions, providerProps: Record<string, unknown> = {}) {
  return render(
    <ToastProvider {...providerProps}>
      <Trigger options={options} />
    </ToastProvider>,
  );
}

describeContract({
  slot: "toast-viewport",
  render: (props) => <ToastProvider {...props} />,
  root: () => document.querySelector<HTMLElement>('[data-slot="toast-viewport"]'),
});

afterEach(() => {
  vi.useRealTimers();
});

describe("interaction", () => {
  it("shows a toast with title, description and tone, then closes it from Dismiss", async () => {
    setup({ title: "Saved", description: "All changes stored.", tone: "success" });
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    const toast = await screen.findByText("Saved");
    const root = toast.closest<HTMLElement>('[data-slot="toast"]');
    expect(root?.dataset["tone"]).toBe("success");
    expect(screen.getByText("All changes stored.")).toBeTruthy();
    await userEvent.hover(toast);
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => expect(screen.queryByText("Saved")).toBeNull());
  });

  it("names the close button with closeLabel, and answers apiRef without a component below it", async () => {
    // Asked for on 26 December 2026: a block that deletes offers Undo in a toast of its own, in its own words.
    const toasts = createRef<ToastApi>();
    render(<ToastProvider closeLabel="Sluiten" apiRef={toasts} />);
    act(() => void toasts.current!.add({ title: "Bisque firing verwijderd" }));
    await userEvent.hover(await screen.findByText("Bisque firing verwijderd"));
    await userEvent.click(await screen.findByRole("button", { name: "Sluiten" }));
    await waitFor(() => expect(screen.queryByText("Bisque firing verwijderd")).toBeNull());
  });

  it("closes by itself after its timeout", async () => {
    // On the real clock a busy computer can spend the whole timeout before the test looks.
    vi.useFakeTimers();
    setup({ title: "Quick", timeout: 60 });
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    await act(() => vi.advanceTimersByTimeAsync(59));
    const root = screen.getByText("Quick").closest<HTMLElement>('[data-slot="toast"]');
    expect(root?.dataset["state"]).toBe("open");
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(root?.dataset["state"]).toBe("closed");
    await act(() => vi.runOnlyPendingTimersAsync());
    expect(screen.queryByText("Quick")).toBeNull();
  });

  it("keeps a toast with timeout 0 until it is dismissed", async () => {
    setup({ title: "Stays", timeout: 0 });
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await screen.findByText("Stays");
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
    expect(screen.getByText("Stays")).toBeTruthy();
  });

  it("runs the action, and reports close when the toast is dismissed", async () => {
    const onClick = vi.fn();
    const onClose = vi.fn();
    setup({ title: "Update ready", action: { label: "Reload", onClick }, onClose, timeout: 0 });
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await userEvent.click(await screen.findByRole("button", { name: "Reload" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.hover(screen.getByText("Update ready"));
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("shows exactly one toast when an effect adds it and lists useToast as a dependency", async () => {
    function Effect() {
      const toast = useToast();
      const [, setTick] = useState(0);
      useEffect(() => {
        toast.add({ title: "From an effect", timeout: 0 });
      }, [toast]);
      return (
        <button type="button" onClick={() => setTick((n) => n + 1)}>
          Rerender
        </button>
      );
    }
    render(
      <ToastProvider>
        <Effect />
      </ToastProvider>,
    );
    await screen.findByText("From an effect");
    await userEvent.click(screen.getByRole("button", { name: "Rerender" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(screen.getAllByText("From an effect")).toHaveLength(1);
  });

  it("announces politely by default and as an alert when urgent", async () => {
    render(
      <ToastProvider>
        <Trigger label="Calm" options={{ title: "Calm one", timeout: 0 }} />
        <Trigger label="Urgent" options={{ title: "Urgent one", urgent: true, timeout: 0 }} />
      </ToastProvider>,
    );
    const viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(viewport?.getAttribute("aria-live")).toBe("polite");
    await userEvent.click(screen.getByRole("button", { name: "Calm" }));
    await screen.findAllByText("Calm one");
    expect(document.querySelector('[role="alert"]')).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Urgent" }));
    await screen.findAllByText("Urgent one");
    expect(document.querySelector('[role="alert"]')?.textContent).toContain("Urgent one");
  });

  it("shows at most the limit at once", async () => {
    render(
      <ToastProvider limit={1}>
        <Trigger options={{ title: "First", timeout: 0 }} label="One" />
        <Trigger options={{ title: "Second", timeout: 0 }} label="Two" />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "One" }));
    await userEvent.click(screen.getByRole("button", { name: "Two" }));
    const limited = document.querySelectorAll('[data-slot="toast"][data-limited]');
    const total = document.querySelectorAll('[data-slot="toast"]');
    expect(total.length).toBe(2);
    expect(limited.length).toBe(1);
  });
});

describe("keyboard", () => {
  it("reaches the dismiss button through the region shortcut and closes it with Enter", async () => {
    setup({ title: "Reachable", timeout: 0 });
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await screen.findByText("Reachable");
    await userEvent.keyboard("{F6}");
    const close = await screen.findByRole("button", { name: "Dismiss notification" });
    for (let step = 0; step < 3 && document.activeElement !== close; step += 1) {
      await userEvent.tab();
    }
    expect(document.activeElement).toBe(close);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryByText("Reachable")).toBeNull());
  });

  it("lets F6 move focus into the notification region", async () => {
    setup({ title: "Region", timeout: 0 });
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await screen.findByText("Region");
    await userEvent.keyboard("{F6}");
    const viewport = document.querySelector('[data-slot="toast-viewport"]');
    await waitFor(() => expect(viewport?.contains(document.activeElement)).toBe(true));
  });
});

describe("axe", () => {
  it("has no violations with every tone showing", async () => {
    render(
      <ToastProvider limit={5}>
        {(["neutral", "success", "warning", "danger", "info"] as const).map((tone) => (
          <Trigger
            key={tone}
            label={tone}
            options={{ tone, title: `A ${tone} toast`, description: "Details.", timeout: 0 }}
          />
        ))}
      </ToastProvider>,
    );
    for (const tone of ["neutral", "success", "warning", "danger", "info"]) {
      await userEvent.click(screen.getByRole("button", { name: tone }));
    }
    await screen.findByText("A info toast");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags an icon-only dismiss button with no name, proving the check can fail", async () => {
    const { container } = render(
      <button type="button">
        <svg aria-hidden="true" />
      </button>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});

// Intent (feedback set: spinner, meter, banner, steps and upgrades): a promise call moves one toast from working ("Saving invoice") to
// done ("Invoice saved") or failed ("Could not save", with Try again). Toasts stay a list.
describe("promise", () => {
  function deferred() {
    let resolve!: () => void;
    let reject!: (error: Error) => void;
    const promise = new Promise<void>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  const messages = {
    working: { title: "Saving invoice", description: "INV-0142" },
    done: { title: "Invoice saved", description: "INV-0142" },
    failed: { title: "Could not save", description: "No answer from the server." },
  };

  function Save({ task }: { task: () => Promise<void> }) {
    const toast = useToast();
    return (
      <button type="button" onClick={() => toast.promise(task, messages)}>
        Save invoice
      </button>
    );
  }

  const toasts = () => document.querySelectorAll<HTMLElement>('[data-slot="toast"]');
  // An urgent toast is also copied into Base UI's alert announcer, so read the title in the toast.
  const title = () => toasts()[0]?.querySelector('[data-slot="toast-title"]')?.textContent;
  const showsTitle = (text: string) => waitFor(() => expect(title()).toBe(text));

  it("moves one toast from working to done", async () => {
    const work = deferred();
    render(
      <ToastProvider>
        <Save task={() => work.promise} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save invoice" }));
    await screen.findByText("Saving invoice");
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]?.dataset["working"]).toBe("true");
    expect(toasts()[0]?.querySelector('[data-slot="spinner"]')).not.toBeNull();
    await act(async () => {
      work.resolve();
      await Promise.resolve();
    });
    await screen.findByText("Invoice saved");
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]?.dataset["tone"]).toBe("success");
    expect(toasts()[0]?.hasAttribute("data-working")).toBe(false);
    expect(screen.queryByText("Saving invoice")).toBeNull();
  });

  it("stays on working past the provider's timeout while the task runs", async () => {
    const work = deferred();
    render(
      <ToastProvider timeout={60}>
        <Save task={() => work.promise} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save invoice" }));
    await screen.findByText("Saving invoice");
    await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
    expect(screen.getByText("Saving invoice")).toBeTruthy();
    await act(async () => {
      work.resolve();
      await Promise.resolve();
    });
  });

  it("fails into a danger toast that stays, and Try again runs the task again in the same toast", async () => {
    const attempts = [deferred(), deferred()];
    let call = 0;
    const task = vi.fn(() => attempts[call++]!.promise);
    render(
      <ToastProvider timeout={60}>
        <Save task={task} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save invoice" }));
    await act(async () => {
      attempts[0]!.reject(new Error("timeout"));
      await Promise.resolve();
    });
    await showsTitle("Could not save");
    expect(toasts()[0]?.dataset["tone"]).toBe("danger");
    await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
    expect(title()).toBe("Could not save");

    // Base UI hides an urgent toast from the accessibility tree until focus enters it, because its
    // alert announcer has already read it; a pointer still reaches the action.
    await userEvent.click(
      within(toasts()[0]!).getByRole("button", { name: "Try again", hidden: true }),
    );
    expect(task).toHaveBeenCalledTimes(2);
    await screen.findByText("Saving invoice");
    expect(toasts()).toHaveLength(1);
    await act(async () => {
      attempts[1]!.resolve();
      await Promise.resolve();
    });
    await screen.findByText("Invoice saved");
    expect(toasts()).toHaveLength(1);
  });

  it("offers no retry when retryLabel is null", async () => {
    const work = deferred();
    function SaveOnce() {
      const toast = useToast();
      return (
        <button
          type="button"
          onClick={() => toast.promise(() => work.promise, { ...messages, retryLabel: null })}
        >
          Save invoice
        </button>
      );
    }
    render(
      <ToastProvider>
        <SaveOnce />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save invoice" }));
    await act(async () => {
      work.reject(new Error("timeout"));
      await Promise.resolve();
    });
    await showsTitle("Could not save");
    expect(
      within(toasts()[0]!).queryByRole("button", { name: "Try again", hidden: true }),
    ).toBeNull();
  });

  it("has no axe violations while working and after failing", async () => {
    const work = deferred();
    render(
      <ToastProvider>
        <Save task={() => work.promise} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save invoice" }));
    await screen.findByText("Saving invoice");
    expect(await axeViolations(document.body)).toEqual([]);
    await act(async () => {
      work.reject(new Error("timeout"));
      await Promise.resolve();
    });
    await showsTitle("Could not save");
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
