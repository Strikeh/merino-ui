import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { reducedBranches } from "../../contract/motion";
import { finishedSentences } from "./sentences";
import { StreamingAnswer } from "./streaming-answer";
import { Demo } from "./streaming-answer.demo";

describeContract({
  slot: "streaming-answer",
  render: (props) => <StreamingAnswer status="done" text="Ready." {...props} />,
});

const css = readFileSync(path.join(import.meta.dirname, "streaming-answer.css"), "utf8");
const announcer = () => document.querySelector('[data-slot="streaming-answer-announcer"]')!;
const announced = () => [...announcer().children].map((said) => said.textContent);
const answerText = () => document.querySelector('[data-slot="streaming-answer-text"]')!;

describe("sentences", () => {
  // The plan's ask: "a status region reads each finished sentence, never each chunk".
  it("holds a sentence back until something follows its full stop", () => {
    expect(finishedSentences("The total is 3.", false)).toEqual([]);
    expect(finishedSentences("The total is 3.5 kg. Ship", false)).toEqual(["The total is 3.5 kg."]);
    expect(finishedSentences("The total is 3.5 kg. Ship it", true)).toEqual([
      "The total is 3.5 kg.",
      "Ship it",
    ]);
  });

  it("ends a line at its break and leaves Markdown's marks out", () => {
    expect(finishedSentences("## Next steps\n1.\n- Send **the** `invoice`\n", false)).toEqual([
      "Next steps",
      "Send the invoice",
    ]);
  });
});

describe("interaction", () => {
  it("announces whole sentences as they finish, then that the answer is done", () => {
    const { rerender } = render(<StreamingAnswer status="writing" text="Two are late. The fir" />);
    expect(announced()).toEqual(["Two are late."]);
    const first = announcer().firstElementChild;
    rerender(<StreamingAnswer status="writing" text="Two are late. The first is old. Pay" />);
    expect(announced()).toEqual(["Two are late.", "The first is old."]);
    // The same node: an unchanged sentence is not added, so not read, again.
    expect(announcer().firstElementChild).toBe(first);
    rerender(<StreamingAnswer status="done" text="Two are late. The first is old. Pay it" />);
    expect(announced()).toEqual(["Two are late.", "The first is old.", "Pay it", "Done"]);
  });

  it("marks the text busy, which shows the caret, only while thinking or writing", () => {
    const { rerender } = render(<StreamingAnswer status="thinking" text="" />);
    expect(answerText().getAttribute("aria-busy")).toBe("true");
    expect(answerText().querySelector("p")).not.toBeNull();
    for (const status of ["done", "stopped", "failed"] as const) {
      rerender(<StreamingAnswer status={status} text="Two are late." />);
      expect(answerText().getAttribute("aria-busy")).toBe("false");
    }
  });

  // The plan's ask: "Failed with Try again" and "Copy and Try again when done".
  it.each([
    ["writing", []],
    ["done", ["Copy", "Try again"]],
    ["stopped", ["Copy", "Try again"]],
    ["failed", ["Try again"]],
  ] as const)("offers the right actions when %s", (status, actions) => {
    render(<StreamingAnswer status={status} text="Two are late." onRetry={() => undefined} />);
    const names = screen
      .queryAllByRole("button")
      .map((button) => button.getAttribute("aria-label") ?? button.textContent);
    expect(names).toEqual(actions);
  });

  it("copies the raw text and asks again", async () => {
    const person = userEvent.setup();
    const retry = vi.fn();
    render(<StreamingAnswer status="done" text="**Two** are late." onRetry={retry} />);
    await person.click(screen.getByRole("button", { name: "Copy" }));
    await expect(navigator.clipboard.readText()).resolves.toBe("**Two** are late.");
    await person.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  // The plan's ask: "a render prop takes the caller's Markdown, plain paragraphs by default".
  it("draws plain paragraphs, or what renderText returns", () => {
    const { rerender } = render(<StreamingAnswer status="done" text={"One.\n\nTwo."} />);
    expect([...answerText().children].map((p) => p.textContent)).toEqual(["One.", "Two."]);
    rerender(<StreamingAnswer status="done" text="One" renderText={(text) => <h3>{text}!</h3>} />);
    expect(answerText().innerHTML).toBe("<h3>One!</h3>");
  });
});

describe("keyboard", () => {
  it("reaches Copy, then Try again", async () => {
    render(<StreamingAnswer status="done" text="Done." onRetry={() => undefined} />);
    await userEvent.tab();
    expect(document.activeElement?.getAttribute("data-slot")).toBe("copy-button");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Try again" }));
  });
});

describe("reduced motion", () => {
  // The plan's ask: the caret "stands still under reduced motion".
  it("has a branch for the system setting and one for data-motion=reduced", () => {
    expect(reducedBranches(css)).toEqual({ systemSetting: true, attribute: true });
  });
});

describe("axe", () => {
  it("has no violations in any status", async () => {
    const { container } = render(
      <>
        <StreamingAnswer status="thinking" text="" />
        <StreamingAnswer status="writing" text="Two are" />
        <StreamingAnswer status="done" text="Two are late." onRetry={() => undefined} />
        <StreamingAnswer status="stopped" text="Two" />
        <StreamingAnswer status="failed" text="" onRetry={() => undefined} />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("can fail: an unnamed action is reported", async () => {
    const { container } = render(
      <StreamingAnswer status="done" text="Done." actions={<button type="button" />} />,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});

describe("streaming answer demo", () => {
  // Intent (request): the preview's Try again does not sit there without an effect.
  it("Try again on the failed answer starts it over", async () => {
    render(<Demo />);
    const retry = screen.getAllByRole("button", { name: "Try again" }).at(-1)!;
    const answer = retry.closest('[data-slot="streaming-answer"]')!;
    expect(answer.getAttribute("data-state")).toBe("failed");
    await userEvent.click(retry);
    expect(answer.getAttribute("data-state")).toBe("thinking");
  });
});
