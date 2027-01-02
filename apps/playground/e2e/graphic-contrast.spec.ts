import { expect } from "@playwright/test";
import { testAccentMarks } from "./accent-marks";

// Intent: people read an amount, a place or a state from these accent marks, and no label sits on
// them, so each keeps 3:1 against the card behind it (WCAG 1.4.11) in both themes and at every accent
// hue. The plain accent token fails this on the dark theme, where it is made to carry a white label.
// Pro items are in graphic-contrast-pro.spec.ts, which the public export leaves out.

const handle = '[data-slot="resizable-handle-thumb"]';

testAccentMarks([
  {
    item: "beam",
    part: "light",
    selector: '[data-slot="beam-light"][visibility="visible"]',
    property: "stroke",
    // Paused, so the light stands still while every accent is read.
    act: async (page) => {
      await page.locator('[data-slot="beam-light"][visibility="visible"]').first().waitFor();
      await page.getByRole("button", { name: "Pause" }).click();
    },
  },
  {
    item: "progress",
    part: "bar",
    selector:
      '[data-slot="progress"][data-shape="bar"][data-tone="accent"] [data-slot="progress-indicator"]',
    property: "background-color",
  },
  {
    item: "progress",
    part: "ring",
    selector:
      '[data-slot="progress"][data-shape="ring"][data-tone="accent"] [data-slot="progress-indicator"]',
    property: "stroke",
  },
  {
    item: "meter",
    part: "bar",
    selector: '[data-slot="meter"][data-tone="accent"] [data-slot="meter-indicator"]',
    property: "background-color",
  },
  {
    item: "meter",
    part: "first segment",
    selector: '[data-slot="meter-segment"][data-tone="accent"]',
    property: "background-color",
  },
  {
    item: "meter",
    part: "legend swatch",
    selector: '[data-slot="meter-legend"] li:first-child > [aria-hidden="true"]',
    property: "background-color",
  },
  {
    item: "tabs",
    part: "line under the chosen tab",
    selector: '[data-slot="tabs-indicator"][data-variant="line"][data-orientation="horizontal"]',
    property: "background-color",
  },
  {
    item: "tabs",
    part: "line beside the chosen tab",
    selector: '[data-slot="tabs-indicator"][data-variant="line"][data-orientation="vertical"]',
    property: "background-color",
  },
  {
    item: "steps",
    part: "ring of the current step",
    selector: '[data-slot="steps-item"][data-state="current"] [data-slot="steps-marker"]',
    property: "border-top-color",
  },
  {
    item: "steps",
    part: "line after a done step",
    selector: '[data-slot="steps-item"][data-state="done"] [data-slot="steps-connector"]',
    property: "background-color",
  },
  {
    item: "spinner",
    part: "arc",
    selector: '[data-slot="spinner-arc"] path',
    property: "stroke",
  },
  {
    item: "toast",
    part: "loading icon",
    selector: '[data-slot="toast"][data-working] [data-slot="spinner-arc"] path',
    property: "stroke",
    on: "surface-overlay",
    act: async (page) => {
      await page.getByRole("button", { name: "Show working toast" }).click();
      await expect(page.locator('[data-slot="toast"][data-working]')).toBeVisible();
    },
  },
  {
    item: "timeline",
    part: "dot",
    selector: '[data-slot="timeline-item"][data-tone="accent"] [data-slot="timeline-dot"]',
    property: "background-color",
  },
  {
    item: "tag",
    part: "dot",
    selector: '[data-slot="tag"][data-tone="accent"] [data-slot="tag-dot"]',
    property: "background-color",
  },
  {
    item: "indicator",
    part: "dot",
    selector: '[data-slot="indicator"][data-tone="accent"] [data-kind="dot"]',
    property: "background-color",
  },
  {
    item: "code-block",
    part: "bar beside a highlighted line",
    selector: '[data-slot="code-block-line"][data-highlighted]',
    property: "box-shadow",
  },
  {
    item: "choice-cards",
    part: "border of the chosen card",
    selector: '[data-slot="choice-card"][data-checked]',
    property: "border-top-color",
  },
  {
    item: "resizable-panels",
    part: "handle line under the pointer",
    selector: '[data-slot="resizable-handle-line"]',
    property: "background-color",
    act: (page) => page.locator(handle).first().hover(),
  },
  {
    item: "resizable-panels",
    part: "handle line while it is dragged",
    selector: `${handle}[data-dragging] [data-slot="resizable-handle-line"]`,
    property: "background-color",
    act: async (page) => {
      await page.locator(handle).first().hover();
      await page.mouse.down();
      await page.mouse.move(0, 0);
    },
  },
  {
    item: "rating-stars",
    part: "stars",
    selector: '[data-slot="rating-stars"][data-tone="accent"] [data-slot="rating-stars-fill"]',
    property: "color",
  },
  {
    item: "rating-badge",
    part: "laurels",
    selector: '[data-slot="rating-badge-laurel"][data-tone="accent"]',
    property: "color",
  },
]);
