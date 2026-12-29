import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { AnswerFeedback } from "./answer-feedback";

describeContract({
  slot: "answer-feedback",
  render: (props) => <AnswerFeedback {...props} />,
});

const good = () => screen.getByRole("button", { name: "Good answer" });
const bad = () => screen.getByRole("button", { name: "Bad answer" });
const panel = () => document.querySelector('[data-slot="answer-feedback-panel"]')!;
const thanks = () => screen.queryByText("Thanks for the feedback");

describe("interaction", () => {
  it("sends a thumbs up at once and thanks", async () => {
    const send = vi.fn();
    render(<AnswerFeedback onSubmit={send} />);
    await userEvent.click(good());
    expect(send).toHaveBeenCalledWith({ rating: "up", reasons: [], note: "" });
    expect(thanks()).not.toBeNull();
    expect(panel().getAttribute("inert")).toBe("");
  });

  // The plan's ask: "down opens reason chips and a note; Send thanks ... and folds back".
  it("opens reasons and a note on thumbs down, then sends, thanks and folds", async () => {
    const send = vi.fn();
    render(<AnswerFeedback onSubmit={send} />);
    expect(panel().getAttribute("inert")).toBe("");
    await userEvent.click(bad());
    expect(panel().hasAttribute("inert")).toBe(false);
    expect(send).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Too long" }));
    await userEvent.click(screen.getByRole("button", { name: "Too vague" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Note (optional)" }), " Shorter ");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(send).toHaveBeenCalledWith({
      rating: "down",
      reasons: ["Too long", "Too vague"],
      note: "Shorter",
    });
    expect(panel().getAttribute("inert")).toBe("");
    expect(thanks()).not.toBeNull();
    expect(document.querySelector("[data-merino-check]")?.getAttribute("data-state")).toBe("on");
    expect(document.activeElement).toBe(bad());
  });

  it("takes the rating back on a second press and closes the reasons", async () => {
    const change = vi.fn();
    render(<AnswerFeedback onValueChange={change} />);
    await userEvent.click(bad());
    await userEvent.click(bad());
    expect(change.mock.calls).toEqual([["down"], [null]]);
    expect(panel().getAttribute("inert")).toBe("");
  });

  it("stays on a controlled rating until the parent changes it", async () => {
    render(<AnswerFeedback value={null} />);
    await userEvent.click(good());
    expect(good().getAttribute("aria-pressed")).toBe("false");
    expect(thanks()).toBeNull();
  });
});

describe("keyboard", () => {
  it("moves between the thumbs with arrows and opens the reasons with Enter", async () => {
    render(<AnswerFeedback />);
    await userEvent.tab();
    expect(document.activeElement).toBe(good());
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(bad().getAttribute("aria-expanded")).toBe("true");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Wrong facts" }));
  });
});

describe("axe", () => {
  it("has no violations idle and with the reasons open", async () => {
    const { container } = render(<AnswerFeedback />);
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(bad());
    expect(await axeViolations(container)).toEqual([]);
  });

  it("can fail: an empty reason chip is reported", async () => {
    const { container } = render(<AnswerFeedback defaultValue="down" reasons={[""]} />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
