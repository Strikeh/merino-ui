function stopNativePress(event: Event): void {
  // A disabled input ignores the press by itself, and a tap on it still has to take the focus off the
  // field that had it.
  if (!(event.currentTarget as HTMLInputElement).disabled) event.preventDefault();
}

/**
 * Takes back what the browser's own range input makes of a touch. A finger that lands while the page still
 * glides from a swipe sends a touchstart that cannot be canceled, and that input then follows the finger.
 */
function undoNativeTouch(input: HTMLInputElement): void {
  let touched = false;
  let letGo: ReturnType<typeof setTimeout> | undefined;
  const touch = () => {
    clearTimeout(letGo);
    touched = true;
  };
  const end = (event: TouchEvent) => {
    if (event.targetTouches.length > 0) return;
    // Firefox moves its range input once more after the listeners of the last touch event.
    letGo = setTimeout(() => {
      touched = false;
    });
  };
  input.addEventListener("touchstart", touch, { passive: true });
  input.addEventListener("touchend", end, { passive: true });
  input.addEventListener("touchcancel", end, { passive: true });
  input.addEventListener("input", (event) => {
    // Without a finger on it, the input answers a screen reader's own step up or down.
    if (!touched) return;
    // React keeps the value it rendered last in defaultValue.
    input.value = input.defaultValue;
    event.stopImmediatePropagation();
  });
}

/**
 * The `inputRef` of a Base UI Slider thumb: lets a screen reader find the input by pointing at the
 * thumb. Base UI hides that input with a clip, and a browser skips a clipped element when it looks up
 * what stands at a point. Unclipped and transparent it is found, but it also takes the presses on the
 * thumb, which reach Base UI from there as before.
 */
export function findableSliderInput(input: HTMLInputElement | null): void {
  if (!input) return;
  // The browser's own range input answers a press by jumping to a value, as if its whole range lay
  // within the thumb. React listens to touchstart passively, where preventDefault does nothing.
  input.addEventListener("mousedown", stopNativePress);
  input.addEventListener("touchstart", stopNativePress, { passive: false });
  undoNativeTouch(input);
  unclip(input);
}

// Set from script and not with a class, so the input of a server-rendered page stays clipped until the
// listeners that guard it are on it.
function unclip(input: HTMLInputElement): void {
  Object.assign(input.style, { clipPath: "none", opacity: "0", cursor: "inherit" });
}

/**
 * `findableSliderInput` for a slider that lies over content a swipe should still scroll, such as one
 * drawn over a whole chart: a touch stays the page's, and what the browser's input makes of it is undone.
 */
export function findableScrollingSliderInput(input: HTMLInputElement | null): void {
  if (!input) return;
  input.addEventListener("mousedown", stopNativePress);
  undoNativeTouch(input);
  unclip(input);
  input.style.touchAction = "pan-y";
}

/**
 * Classes for a Base UI Slider thumb whose input is a `findableSliderInput`: a finger that lands beside
 * the thumb stays on what it touched.
 *
 * Chromium moves a finger that lands within 16 px of a control onto it, so a swipe beside the thumb would
 * go to the slider and the page would stay still. It leaves the finger alone when a box of that control
 * already holds the point. That box is the range input's own track: 16 px larger, but cut off by the input
 * (Base UI hides its overflow), so it takes no press out there. The track's own thumb would draw the
 * finger to itself.
 */
export const sliderFingerGuard =
  "[&>input::-webkit-slider-runnable-track]:absolute [&>input::-webkit-slider-runnable-track]:-inset-[16px] [&>input::-webkit-slider-runnable-track]:self-stretch [&>input::-webkit-slider-thumb]:pointer-events-none";
