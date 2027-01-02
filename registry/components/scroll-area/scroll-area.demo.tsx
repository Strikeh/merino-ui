import { SourcesAndFiles } from "./scroll-area.play";

export function Demo() {
  return <SourcesAndFiles />;
}

export const themeProbe = {
  selector: '[data-slot="scroll-area"][data-orientation="horizontal"]',
  hook: "--merino-hairline",
  property: "border-top-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="scroll-area-viewport"]' },
  {
    press: "End",
    expectAttr: {
      selector: '[data-slot="scroll-area-viewport"]',
      name: "data-overflow-y-start",
      value: "",
    },
  },
  { press: "Tab", expectFocus: '[data-source="rates"] a' },
];
