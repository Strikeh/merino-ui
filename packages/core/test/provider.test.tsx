import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UiProvider, useUiComponents } from "../src/index.js";

function Probe() {
  const { Link, Image } = useUiComponents();
  return (
    <>
      <Link href="/docs">Docs</Link>
      <Image src="/a.png" alt="Logo" />
    </>
  );
}

describe("UiProvider", () => {
  it("renders plain anchor and img elements without a provider", () => {
    render(<Probe />);
    expect(screen.getByRole("link", { name: "Docs" }).getAttribute("href")).toBe("/docs");
    expect(screen.getByRole("img", { name: "Logo" }).getAttribute("src")).toBe("/a.png");
  });

  it("uses the app's own link component and keeps the default image", () => {
    render(
      <UiProvider
        components={{
          Link: ({ href, children }) => <a href={`/base${href}`}>{children}</a>,
        }}
      >
        <Probe />
      </UiProvider>,
    );
    expect(screen.getByRole("link", { name: "Docs" }).getAttribute("href")).toBe("/base/docs");
    expect(screen.getByRole("img", { name: "Logo" })).toBeTruthy();
  });
});
