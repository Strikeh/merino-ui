"use client";

import { PhotoCropper } from "./photo-cropper";

/** A crooked holiday snapshot with its person far to the right; she is invented, the picture made by AI. */
const PHOTO = new URL("./pictures/harbour.webp", import.meta.url).href;

export function Demo() {
  return <PhotoCropper src={PHOTO} className="mx-auto max-w-md" />;
}

export const themeProbe = {
  selector: '[data-slot="photo-cropper-stage"]',
  hook: "--merino-photo-cropper-ground",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-position"] input' },
  { press: "ArrowLeft", expectFocus: '[data-slot="photo-cropper-position"] input' },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-zoom"] > button:first-of-type' },
  { press: "Tab", expectFocus: '[data-slot="slider-thumb"] input' },
  { press: "End", expectFocus: '[data-slot="slider-thumb"] input' },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-zoom"] > button:last-of-type' },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-turn"] > button:first-of-type' },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-ruler"] input' },
  {
    press: "ArrowRight",
    expectAttr: {
      selector: '[data-slot="photo-cropper-ruler"] input',
      name: "aria-valuetext",
      value: "0.5 degrees to the right",
    },
  },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-turn"] > button:last-of-type' },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-eyes-button"]' },
  { press: "Tab", expectFocus: '[data-slot="photo-cropper-undo"]' },
];
