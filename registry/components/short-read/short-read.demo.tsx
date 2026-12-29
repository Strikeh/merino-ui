import { ShortRead } from "./short-read";
import { SkyArticle } from "./sky-article";

export function Demo() {
  return (
    <ShortRead defaultValue={20} className="mx-auto w-full max-w-xl text-ui-lg">
      <SkyArticle />
    </ShortRead>
  );
}

export const themeProbe = {
  selector: '[data-slot="slider-indicator"]',
  hook: "--merino-track-on",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="short-read-slider"] input' },
  {
    press: "End",
    expectAttr: { selector: '[data-slot="short-read"]', name: "data-state", value: "whole" },
  },
  {
    press: "Home",
    expectAttr: { selector: '[data-slot="short-read"]', name: "data-state", value: "short" },
  },
  { press: "Tab", expectFocus: '[data-slot="short-read-bar"] [data-slot="button"]' },
  { press: "Tab", expectFocus: '[data-slot="short-read-gap"]' },
  {
    press: "Enter",
    expectFocus: "[data-short-read-focus]",
  },
];
