import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { StatusDot } from "./status-dot";

describeContract({
  slot: "status-dot",
  composable: false,
  render: (props) => <StatusDot label="Online" {...props} />,
});

describe("interaction", () => {
  it("exposes the label as its accessible name and the tone as a hook", () => {
    render(<StatusDot tone="success" label="Online" />);
    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot.dataset["tone"]).toBe("success");
  });

  it("lets a caller class override the default size", () => {
    render(<StatusDot label="Busy" className="size-4" />);
    const dot = screen.getByRole("img", { name: "Busy" });
    expect(dot.className).toContain("size-4");
    expect(dot.className).not.toContain("size-2");
  });
});

describe("keyboard", () => {
  it("is not a tab stop, because it only shows a status", () => {
    render(<StatusDot label="Online" />);
    expect(screen.getByRole("img").tabIndex).toBe(-1);
  });
});

describe("axe", () => {
  it("has no violations in any tone", async () => {
    const { container } = render(
      <div>
        {(["neutral", "success", "warning", "danger"] as const).map((tone) => (
          <StatusDot key={tone} tone={tone} label={`${tone} status`} />
        ))}
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a dot with no name, proving the check can fail", async () => {
    const { container } = render(<span role="img" />);
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
