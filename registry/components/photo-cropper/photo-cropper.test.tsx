import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Dialog, DialogContent, DialogTitle } from "../dialog/dialog";
import { PhotoCropper, type PhotoCrop, type PhotoCropperProps } from "./photo-cropper";
import { held, fresh, levelEyes, mostZoom } from "./photo-cropper-geometry";

// Intent (the approved plan): people drag, zoom, turn a quarter and straighten a photo in a round or
// square frame, or press both eyes so it levels, centres and sizes itself; no corner is ever empty; a
// crop is kept in pixels of the upright original and reopens in the same place; it works by keyboard,
// without a drag and with a screen reader. The sample photo is 1,672 by 941 px with its eyes at
// (1262, 304) and (1390, 334).

const WIDE = { width: 1672, height: 941 };

// jsdom loads no pictures: this one opens every address as the sample photo, but "missing".
class Picture {
  naturalWidth = WIDE.width;
  naturalHeight = WIDE.height;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(url: string) {
    queueMicrotask(() => (url.includes("missing") ? this.onerror : this.onload)?.());
  }
}

beforeEach(() => vi.stubGlobal("Image", Picture));
afterEach(() => vi.unstubAllGlobals());

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const root = () => slot("photo-cropper");
const stage = () => slot("photo-cropper-stage");
const button = (name: string) => screen.getByRole("button", { name });
const slider = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name });
const across = () => slider("Photo position, left and right");
const ruler = () => slider("Straighten");
const said = () => slot("photo-cropper-announcement").textContent;
/** The turn of the photo as drawn. */
const drawnTurn = () =>
  /rotate\((-?[\d.]+)deg\)/.exec(slot("photo-cropper-photo").style.transform)![1];

/** Renders and waits for the photo; `last` is the latest crop given out. */
async function open(props: Partial<PhotoCropperProps> = {}) {
  const changed = vi.fn<(crop: PhotoCrop) => void>();
  const committed = vi.fn<(crop: PhotoCrop) => void>();
  const view = render(
    <PhotoCropper src="/harbour.webp" onCropChange={changed} onCropCommit={committed} {...props} />,
  );
  await waitFor(() => expect(root().dataset["state"]).toBe("framing"));
  const last = () => changed.mock.lastCall![0];
  return { ...view, changed, committed, last };
}

const key = (name: string, extra: object = {}) =>
  fireEvent.keyDown(stage(), { key: name, ...extra });

/** A press at a point of the stage, which jsdom places at the window's corner, 408 by 312. */
function press(x: number, y: number, id = 1) {
  fireEvent.pointerDown(stage(), { pointerId: id, button: 0, clientX: x, clientY: y });
  fireEvent.pointerUp(stage(), { pointerId: id, button: 0, clientX: x, clientY: y });
}
// With the whole photo shown, one photo pixel is 408 / 1672 of a stage pixel.
const LEFT_EYE = [307.96, 115.37] as const;
const RIGHT_EYE = [339.19, 122.69] as const;

describeContract({
  slot: "photo-cropper",
  render: (props) => <PhotoCropper src="/harbour.webp" {...props} />,
});

describe("geometry", () => {
  it("shows a square of at most 424 px of a 1,000 by 600 photo turned 45 degrees", () => {
    const photo = { width: 1000, height: 600 };
    const crop = held(photo, 1, { ...fresh(photo), straighten: 45 });
    expect(crop.width).toBeCloseTo(424.26, 1);
    expect(crop.height).toBeCloseTo(424.26, 1);
  });

  it("keeps every corner of a turned frame on the photo, wherever it was asked to be", () => {
    for (let index = 0; index < 400; index++) {
      // A fixed walk over places, zooms, turns and shapes.
      const aspect = [1, 3, 0.5][index % 3]!;
      const turn = ((index * 37) % 91) - 45;
      const quarter = (index % 4) - 2;
      const crop = held(WIDE, aspect, {
        x: (index * 211) % 2200,
        y: (index * 97) % 1300,
        zoom: 1 + (index % 7) / 2,
        quarter,
        straighten: turn,
      });
      const radians = (crop.turn * Math.PI) / 180;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const [dx, dy] = [(a! * crop.width) / 2, (b! * crop.height) / 2];
        const x = crop.x + dx * Math.cos(radians) + dy * Math.sin(radians);
        const y = crop.y - dx * Math.sin(radians) + dy * Math.cos(radians);
        expect(x).toBeGreaterThan(-0.01);
        expect(x).toBeLessThan(1672.01);
        expect(y).toBeGreaterThan(-0.01);
        expect(y).toBeLessThan(941.01);
      }
    }
  });

  it("stops zooming when the longest side of the crop is 256 px of the photo", () => {
    expect(mostZoom(WIDE, 1)).toBeCloseTo(941 / 256, 5);
    expect(mostZoom(WIDE, 3)).toBeCloseTo(1672 / 256, 5);
    expect(mostZoom({ width: 200, height: 200 }, 1)).toBe(1);
  });

  it("turns the sample photo 13.2 degrees left from its eyes, pressed in either order", () => {
    const [one, two] = [
      { x: 1262, y: 304 },
      { x: 1390, y: 334 },
    ];
    for (const framing of [
      levelEyes(WIDE, 1, 3.67, 0, one, two),
      levelEyes(WIDE, 1, 3.67, 0, two, one),
    ]) {
      expect(framing.quarter).toBe(0);
      expect(framing.straighten).toBe(-13.2);
    }
  });

  it("keeps the eye that stood left on a quarter-turned photo on the left", () => {
    // Turned 90 degrees right, the eye at the bottom of the upright photo stands on the left.
    const framing = levelEyes(WIDE, 1, 3.67, 90, { x: 800, y: 300 }, { x: 800, y: 420 });
    expect(framing.quarter).toBe(1);
    expect(framing.straighten).toBe(0);
  });
});

describe("interaction", () => {
  it("gives the whole crop once the photo is there, and its turns and moves after that", async () => {
    const { last, committed } = await open();
    expect(last()).toEqual({ x: 836, y: 470.5, width: 941, height: 941, turn: 0 });
    fireEvent.click(button("Turn a quarter right"));
    expect(last().turn).toBe(90);
    fireEvent.click(button("Turn a quarter left"));
    fireEvent.click(button("Turn a quarter left"));
    expect(last().turn).toBe(-90);
    expect(committed).toHaveBeenCalledTimes(3);
    await waitFor(() => expect(said()).toBe("Turned left"));
  });

  it("zooms with its buttons and slider, up to 256 px of the photo", async () => {
    const { last } = await open();
    fireEvent.click(button("Zoom in"));
    expect(last().width).toBeCloseTo(818.26, 1);
    act(() => slider("Zoom").focus());
    await userEvent.keyboard("{End}");
    expect(last().width).toBeCloseTo(256, 1);
    expect(button("Zoom in").getAttribute("aria-disabled")).toBe("true");
  });

  it("zooms in just enough to straighten, and gives the person's own zoom back at level", async () => {
    const { last } = await open();
    fireEvent.keyDown(ruler(), { key: "End" });
    expect(last().turn).toBe(45);
    expect(last().width).toBeCloseTo(665.39, 1);
    fireEvent.keyDown(ruler(), { key: "PageDown" });
    expect(ruler().getAttribute("aria-valuetext")).toBe("40 degrees to the right");
    for (let step = 0; step < 8; step++) fireEvent.keyDown(ruler(), { key: "PageDown" });
    expect(ruler().getAttribute("aria-valuetext")).toBe("Straight");
    expect(last().width).toBe(941);
  });

  it("drags the photo, shows it past the edge with resistance, and settles back on it", async () => {
    const { last, committed } = await open();
    fireEvent.pointerDown(stage(), { pointerId: 1, button: 0, clientX: 204, clientY: 156 });
    // Far past the left edge: the photo stands 268 / 941 of a stage pixel per photo pixel.
    fireEvent.pointerMove(stage(), { pointerId: 1, clientX: 404, clientY: 156 });
    expect(last().x).toBe(470.5);
    const offset = () =>
      Number(
        /translate\((-?[\d.]+)px, -?[\d.]+px\)$/.exec(
          slot("photo-cropper-photo").style.transform,
        )![1],
      );
    // Asked for 133.7, held at 470.5 and shown a third of the way further.
    expect(offset()).toBeCloseTo(-352.6, 0);
    fireEvent.pointerUp(stage(), { pointerId: 1, clientX: 404, clientY: 156 });
    expect(offset()).toBeCloseTo(-470.5, 1);
    expect(committed).toHaveBeenLastCalledWith(expect.objectContaining({ x: 470.5 }));
  });

  it("zooms with two fingers without turning the photo", async () => {
    const { last } = await open();
    const finger = (
      type: "pointerDown" | "pointerMove" | "pointerUp",
      id: number,
      x: number,
      y: number,
    ) => fireEvent[type](stage(), { pointerId: id, button: 0, clientX: x, clientY: y });
    finger("pointerDown", 1, 174, 156);
    finger("pointerDown", 2, 234, 156);
    finger("pointerMove", 1, 144, 126);
    finger("pointerMove", 2, 264, 186);
    finger("pointerUp", 1, 144, 126);
    finger("pointerUp", 2, 264, 186);
    expect(last().width).toBeLessThan(500);
    expect(last().turn).toBe(0);
  });

  it("brings a spot pressed twice to the middle", async () => {
    const { last } = await open();
    press(244, 156);
    press(244, 156);
    // 40 stage pixels right of the middle is 140.4 photo pixels.
    expect(last().x).toBeCloseTo(976.4, 0);
  });

  it("takes the wheel on a page only once the photo was pressed, and in a dialog at once", async () => {
    const { last, unmount } = await open();
    fireEvent.wheel(stage(), { deltaY: -100 });
    expect(last().width).toBe(941);
    press(204, 156);
    fireEvent.wheel(stage(), { deltaY: -100, clientX: 204, clientY: 156 });
    expect(last().width).toBeLessThan(941);
    unmount();

    const changed = vi.fn<(crop: PhotoCrop) => void>();
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Frame your photo</DialogTitle>
          <PhotoCropper src="/harbour.webp" onCropChange={changed} />
        </DialogContent>
      </Dialog>,
    );
    await waitFor(() => expect(root().dataset["state"]).toBe("framing"));
    fireEvent.wheel(stage(), { deltaY: -100 });
    expect(changed.mock.lastCall![0].width).toBeLessThan(941);
  });

  it("levels the photo from two presses, with the eyes above the middle", async () => {
    const { last, committed } = await open();
    fireEvent.click(button("Line up the eyes"), { detail: 1 });
    expect(said()).toBeDefined();
    press(...LEFT_EYE);
    press(...RIGHT_EYE);
    await waitFor(() => expect(last().turn).toBe(-13.2));
    const crop = last();
    // Where each eye now stands from the middle of the frame, turned as the photo is.
    const seen = ([x, y]: readonly [number, number]) => {
      const radians = (crop.turn * Math.PI) / 180;
      const [dx, dy] = [x - crop.x, y - crop.y];
      return [
        dx * Math.cos(radians) - dy * Math.sin(radians),
        dx * Math.sin(radians) + dy * Math.cos(radians),
      ];
    };
    const [one, two] = [seen([1262, 304]), seen([1390, 334])];
    expect(Math.abs(one[1]! - two[1]!)).toBeLessThan(1);
    expect(Math.abs(one[0]! + two[0]!)).toBeLessThan(4);
    expect((one[1]! + two[1]!) / 2 / crop.height).toBeCloseTo(-0.05, 2);
    expect(committed).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(said()).toBe("Eyes level. Turned 13 degrees, moved to the middle and sized."),
    );
    expect(button("Line up the eyes").getAttribute("aria-pressed")).toBe("false");
  });

  it("asks for the other eye again when both presses are nearly one", async () => {
    await open();
    fireEvent.click(button("Line up the eyes"), { detail: 1 });
    press(300, 115);
    press(303, 115);
    expect(slot("photo-cropper-tip").textContent).toBe("Too close. Press the other eye");
  });

  it("offers Undo all only once something changed, and goes back to the start", async () => {
    const { last } = await open();
    const undo = () => slot("photo-cropper-undo");
    expect(undo().classList.contains("invisible")).toBe(true);
    fireEvent.click(button("Turn a quarter right"));
    fireEvent.click(button("Zoom in"));
    expect(undo().classList.contains("invisible")).toBe(false);
    fireEvent.click(undo());
    expect(last()).toEqual({ x: 836, y: 470.5, width: 941, height: 941, turn: 0 });
  });

  it("opens a saved crop where it was left", async () => {
    const saved = { x: 1320, y: 330, width: 640, height: 640, turn: 90 };
    const { last } = await open({ defaultCrop: saved });
    expect(last()).toEqual(saved);
    expect(drawnTurn()).toBe("90");
  });

  it("stays on the parent's crop until the parent changes it", async () => {
    const saved = { x: 836, y: 470.5, width: 941, height: 941, turn: 0 };
    const asked = vi.fn<(crop: PhotoCrop) => void>();
    const { rerender } = await open({ crop: saved, onCropChange: asked });
    fireEvent.click(button("Turn a quarter right"));
    expect(asked.mock.lastCall![0].turn).toBe(90);
    expect(drawnTurn()).toBe("0");
    rerender(<PhotoCropper src="/harbour.webp" crop={{ ...saved, turn: 90 }} />);
    expect(drawnTurn()).toBe("90");
  });

  it("keeps a zoom the parent echoes back through straightening and back", async () => {
    function Parent() {
      const [crop, setCrop] = useState<PhotoCrop>();
      return (
        <>
          <PhotoCropper src="/harbour.webp" crop={crop} onCropChange={setCrop} />
          <output>{crop?.width}</output>
        </>
      );
    }
    render(<Parent />);
    await waitFor(() => expect(root().dataset["state"]).toBe("framing"));
    const width = () => Number(document.querySelector("output")!.textContent);
    fireEvent.keyDown(ruler(), { key: "End" });
    expect(width()).toBeCloseTo(665.39, 1);
    fireEvent.keyDown(ruler(), { key: "Home" });
    fireEvent.keyDown(ruler(), { key: "PageUp" });
    for (let step = 0; step < 8; step++) fireEvent.keyDown(ruler(), { key: "PageUp" });
    expect(width()).toBe(941);
  });

  it("says in words that a photo cannot be opened, and tells the caller", async () => {
    const failed = vi.fn();
    render(<PhotoCropper src="/missing.heic" onError={failed} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "This photo cannot be opened here. Choose a JPG, PNG or WebP.",
    );
    expect(failed).toHaveBeenCalledTimes(1);
    expect(button("Turn a quarter right").hasAttribute("data-disabled")).toBe(true);
  });

  it("does nothing when disabled", async () => {
    const { changed } = await open({ disabled: true });
    changed.mockClear();
    key("ArrowRight");
    key("r");
    press(204, 156);
    fireEvent.wheel(stage(), { deltaY: -100 });
    expect(changed).not.toHaveBeenCalled();
    expect(across().disabled).toBe(true);
    expect(button("Line up the eyes").hasAttribute("data-disabled")).toBe(true);
  });

  it("leaves out the eyes and the ruler when asked", async () => {
    await open({ eyes: false, straighten: false });
    expect(screen.queryByRole("button", { name: "Line up the eyes" })).toBeNull();
    expect(screen.queryByRole("slider", { name: "Straighten" })).toBeNull();
  });
});

describe("keyboard", () => {
  it("moves the photo its own way by 2% of the frame, and 10% with Shift", async () => {
    const { last } = await open();
    key("ArrowRight");
    expect(last().x).toBeCloseTo(817.18, 2);
    key("ArrowLeft", { shiftKey: true });
    expect(last().x).toBeCloseTo(911.28, 2);
    expect(across().getAttribute("aria-valuetext")).toBe("8% left");
  });

  it("takes the arrows on the slider the keyboard stops at, up and down included", async () => {
    const { last } = await open();
    const user = userEvent.setup();
    key("+");
    const from = last();
    act(() => across().focus());
    await user.keyboard("{ArrowDown}");
    // 2% of the frame at this zoom is 16.37 photo pixels, and down moves the frame up the photo.
    expect(last().x).toBeCloseTo(from.x, 2);
    expect(last().y).toBeCloseTo(from.y - 16.37, 1);
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(last().x).toBeCloseTo(from.x + 81.83, 1);
    await waitFor(() => expect(said()).toBe("Moved"));
  });

  it("moves the cross to an eye with the arrows from that slider", async () => {
    await open();
    const user = userEvent.setup();
    act(() => button("Line up the eyes").focus());
    await user.keyboard("{Enter}");
    const before = slot("photo-cropper-photo").style.transform;
    await user.keyboard("{ArrowDown}");
    expect(slot("photo-cropper-photo").style.transform).not.toBe(before);
  });

  it("moves the way the screen shows the photo after a quarter turn", async () => {
    const { last } = await open();
    key("+");
    key("r");
    const before = last().y;
    key("ArrowRight");
    // Turned 90 degrees right, right on the screen is up on the photo.
    expect(last().y).toBeGreaterThan(before);
  });

  it("zooms with plus and minus, turns with R and Shift R, and undoes with 0", async () => {
    const { last } = await open();
    key("+");
    expect(last().width).toBeCloseTo(818.26, 1);
    key("-");
    expect(last().width).toBeCloseTo(941, 1);
    key("R", { shiftKey: true });
    expect(last().turn).toBe(-90);
    key("0");
    expect(last().turn).toBe(0);
  });

  it("is one tab stop on the photo, then each control in turn", async () => {
    await open();
    const user = userEvent.setup();
    await user.tab();
    expect(document.activeElement).toBe(across());
    await user.tab();
    expect(document.activeElement).toBe(button("Zoom out"));
  });

  it("finds the eyes with a cross, and Escape leaves it without closing a dialog", async () => {
    const closed = vi.fn();
    render(
      <Dialog open onOpenChange={closed}>
        <DialogContent>
          <DialogTitle>Frame your photo</DialogTitle>
          <PhotoCropper src="/harbour.webp" />
        </DialogContent>
      </Dialog>,
    );
    await waitFor(() => expect(root().dataset["state"]).toBe("framing"));
    const user = userEvent.setup();
    act(() => button("Line up the eyes").focus());
    await user.keyboard("{Enter}");
    expect(slot("photo-cropper-tip").textContent).toBe("Arrows to one eye, then Enter");
    expect(slot("photo-cropper-cross")).not.toBeNull();
    expect(document.activeElement).toBe(across());
    await user.keyboard("{Escape}");
    expect(slot("photo-cropper-tip")).toBeNull();
    expect(closed).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(closed).toHaveBeenCalled();
  });

  it("sets each eye with Enter where the cross stands", async () => {
    const { last } = await open();
    fireEvent.click(button("Line up the eyes"), { detail: 0 });
    // The cross starts in the middle of the whole photo; each arrow is 4 stage pixels, Shift 24.
    const drive = (right: number, down: number) => {
      for (let step = 0; step < Math.abs(right); step++)
        key(right > 0 ? "ArrowRight" : "ArrowLeft");
      for (let step = 0; step < Math.abs(down); step++) key(down > 0 ? "ArrowDown" : "ArrowUp");
    };
    drive(26, -10);
    key("Enter");
    expect(slot("photo-cropper-tip").textContent).toBe("Arrows to the other eye, then Enter");
    drive(8, 2);
    key("Enter");
    // 32 by 8 stage pixels between the presses.
    await waitFor(() => expect(last().turn).toBe(-14));
  });
});

describe("axe", () => {
  it("passes while framing, finding the eyes, disabled and unreadable", async () => {
    const { container } = await open();
    expect(await axeViolations(container)).toEqual([]);
    fireEvent.click(button("Line up the eyes"), { detail: 0 });
    expect(await axeViolations(container)).toEqual([]);
  });

  it("passes disabled and unreadable", async () => {
    const { container } = await open({ disabled: true });
    expect(await axeViolations(container)).toEqual([]);
    const failed = render(<PhotoCropper src="/missing.heic" />);
    await screen.findByRole("alert");
    expect(await axeViolations(failed.container)).toEqual([]);
  });

  it("can fail: a picture without a description is reported", async () => {
    const { container } = await open();
    container.querySelector("img")!.removeAttribute("alt");
    expect(await axeViolations(container)).not.toEqual([]);
  });
});
