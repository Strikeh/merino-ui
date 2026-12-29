import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UiProvider } from "@merino-ui/core";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { MobileAppStoreButton, type MobileAppStore } from "./mobile-app-store-button";

describeContract({
  slot: "mobile-app-store-button",
  render: (props) => <MobileAppStoreButton store="google-play" href="#play" {...props} />,
});

// Intent (task): "Each button is a link with an accessible name such as "Get it on Google Play"", in
// the stores' own published wording.
const wording: [MobileAppStore, string][] = [
  ["google-play", "Get it on Google Play"],
  ["app-store", "Download on the App Store"],
  ["galaxy-store", "Available on Galaxy Store"],
];

describe("interaction", () => {
  it.each(wording)("%s is a link to the app named %s in both looks", (store, name) => {
    render(
      <>
        <MobileAppStoreButton store={store} href="https://store.test/filled" />
        <MobileAppStoreButton store={store} href="https://store.test/outline" variant="outline" />
      </>,
    );
    const links = screen.getAllByRole("link", { name });
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://store.test/filled",
      "https://store.test/outline",
    ]);
  });

  // Intent (task): the captain chose to drop Merino UI's own outline Google Play badge, which Google has
  // not approved; an outline request for Google Play draws the filled badge that Google publishes.
  it("draws the filled Google Play badge for an outline request", () => {
    render(<MobileAppStoreButton store="google-play" href="#play" variant="outline" />);
    expect(screen.getByRole("link").getAttribute("data-variant")).toBe("filled");
  });

  it("takes a name of the caller's own, such as one with the app in it", () => {
    render(
      <MobileAppStoreButton
        store="google-play"
        href="#play"
        aria-label="Get it on Google Play: Kiln log"
      />,
    );
    expect(screen.getByRole("link").getAttribute("aria-label")).toBe(
      "Get it on Google Play: Kiln log",
    );
  });

  // Intent: Apple and Google ask for their own badge in each language, so a German page shows and
  // says the German words, never the English ones.
  it("shows a store's badge in another language and is named by its words", () => {
    const { container } = render(
      <MobileAppStoreButton store="app-store" href="#app">
        <img src="/badges/app-store-de.svg" alt="Laden im App Store" />
      </MobileAppStoreButton>,
    );
    expect(screen.getByRole("link", { name: "Laden im App Store" })).toBeTruthy();
    expect(container.querySelector("a > svg")).toBeNull();
  });

  it("goes through the app's own link component and keeps its address", () => {
    const Router = ({ href, ...rest }: ComponentProps<"a">) => (
      <a data-router="yes" href={`/out?to=${href}`} {...rest} />
    );
    render(
      <UiProvider components={{ Link: Router }}>
        <MobileAppStoreButton store="app-store" href="app-page" />
      </UiProvider>,
    );
    const link = screen.getByRole("link", { name: "Download on the App Store" });
    expect(link.dataset["router"]).toBe("yes");
    expect(link.getAttribute("href")).toBe("/out?to=app-page");
  });

  // A browser finds a gradient by its id across the page: with one id for two badges, hiding the
  // first (a phone menu, a closed panel) takes the colour out of the second.
  it("gives each badge gradients of its own, so hiding one leaves the other whole", () => {
    const { container } = render(
      <>
        <MobileAppStoreButton store="galaxy-store" href="#a" />
        <MobileAppStoreButton store="galaxy-store" href="#b" variant="outline" />
      </>,
    );
    const badges = [...container.querySelectorAll("svg")];
    expect(badges).toHaveLength(2);
    for (const badge of badges) {
      const used = [...badge.querySelectorAll("path")]
        .map((path) => /^url\(#(.+)\)$/.exec(path.getAttribute("fill") ?? "")?.[1])
        .filter((id) => id !== undefined);
      expect(used).toHaveLength(3);
      for (const id of used) {
        const owners = [...container.querySelectorAll("[id]")].filter((node) => node.id === id);
        expect(owners).toHaveLength(1);
        expect(badge.contains(owners[0]!)).toBe(true);
      }
    }
  });
});

describe("keyboard", () => {
  it("is reached with Tab and opens with Enter", async () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <>
        <MobileAppStoreButton store="app-store" href="#app" onClick={onClick} />
        <MobileAppStoreButton store="google-play" href="#play" />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: "Download on the App Store" }),
    );
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: "Get it on Google Play" }),
    );
  });
});

describe("axe", () => {
  it("has no violations for any store, look or size, or with a picture of the caller's own", async () => {
    const { container } = render(
      <div>
        {wording.map(([store]) => (
          <div key={store}>
            <MobileAppStoreButton store={store} href="#a" />
            <MobileAppStoreButton store={store} href="#b" variant="outline" size="lg" />
          </div>
        ))}
        <MobileAppStoreButton store="app-store" href="#c">
          <img src="/badges/app-store-de.svg" alt="Laden im App Store" />
        </MobileAppStoreButton>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a picture with no words, proving the check can fail", async () => {
    const { container } = render(
      <MobileAppStoreButton store="app-store" href="#c">
        <img src="/badges/app-store-de.svg" alt="" />
      </MobileAppStoreButton>,
    );
    expect((await axeViolations(container)).join()).toContain("link-name");
  });
});
