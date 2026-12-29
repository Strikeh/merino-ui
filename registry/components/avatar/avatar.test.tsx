import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UiProvider } from "@merino-ui/core";
import { axeViolations, describeContract } from "../../contract/harness";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "./avatar";

describeContract({
  slot: "avatar",
  composable: false,
  render: (props) => (
    <Avatar {...props}>
      <AvatarFallback>MJ</AvatarFallback>
    </Avatar>
  ),
});

describe("interaction", () => {
  it("shows the initials when the picture is missing and keeps size and shape as hooks", () => {
    render(
      <Avatar size="xl" shape="square">
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>,
    );
    const avatar = screen.getByText("MJ").closest('[data-slot="avatar"]') as HTMLElement;
    expect(avatar.dataset["size"]).toBe("xl");
    expect(avatar.dataset["shape"]).toBe("square");
  });

  it("renders the picture through the image component of UiProvider", () => {
    render(
      <UiProvider
        components={{
          Image: ({ alt, src, ...rest }) => (
            <img alt={alt} src={src} data-via="provider" {...rest} />
          ),
        }}
      >
        <Avatar>
          <AvatarImage src="/mara.png" alt="Mara Jensen" />
          <AvatarFallback>MJ</AvatarFallback>
        </Avatar>
      </UiProvider>,
    );
    const img = document.querySelector('[data-slot="avatar-image"]');
    expect(img?.getAttribute("data-via")).toBe("provider");
    expect(img?.getAttribute("src")).toBe("/mara.png");
  });

  it("marks the broken picture as errored and keeps the fallback visible after a load error", async () => {
    render(
      <Avatar>
        <AvatarImage src="/missing.png" alt="Mara Jensen" />
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>,
    );
    const img = document.querySelector('[data-slot="avatar-image"]') as HTMLElement;
    fireEvent.error(img);
    await waitFor(() => expect(img.hasAttribute("data-error")).toBe(true));
    expect(img.className).toContain("data-error:hidden");
    expect(screen.getByText("MJ")).toBeTruthy();
  });

  it("names the status dot and omits it when no status is set", () => {
    const { rerender } = render(
      <Avatar status="success" statusLabel="Online">
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>,
    );
    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot.dataset["tone"]).toBe("success");
    rerender(
      <Avatar>
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>,
    );
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("collapses avatars beyond max into a +N count inside a named group", () => {
    render(
      <AvatarGroup label="Project members" max={2}>
        {["AB", "CD", "EF", "GH", "IJ"].map((initials) => (
          <Avatar key={initials}>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>,
    );
    const group = screen.getByRole("group", { name: "Project members" });
    expect(group.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2);
    expect(group.querySelector('[data-slot="avatar-overflow"]')?.textContent).toBe("+33 more");
  });
});

describe("keyboard", () => {
  it("is not a tab stop, because it only shows who someone is", () => {
    render(
      <Avatar>
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>,
    );
    expect(document.querySelector<HTMLElement>('[data-slot="avatar"]')?.tabIndex).toBe(-1);
  });
});

describe("axe", () => {
  it("has no violations for the image, fallback, status and group states", async () => {
    const { container } = render(
      <div>
        <Avatar status="warning" statusLabel="Away">
          <AvatarImage src="/mara.png" alt="Mara Jensen" />
          <AvatarFallback>MJ</AvatarFallback>
        </Avatar>
        <AvatarGroup label="Project members" max={1}>
          <Avatar>
            <AvatarFallback>AB</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>CD</AvatarFallback>
          </Avatar>
        </AvatarGroup>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a status dot without a label, proving the check can fail", async () => {
    const { container } = render(
      <Avatar status="success">
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>,
    );
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
