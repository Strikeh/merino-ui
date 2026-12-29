"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { usePrefersReducedMotion } from "./hooks";

/**
 * Milliseconds in a CSS time token; 0 when it is missing. A minified stylesheet may write 220ms as
 * .22s, so both units are read.
 */
export function tokenMs(element: Element, name: string): number {
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  const amount = Number.parseFloat(value);
  if (Number.isNaN(amount)) return 0;
  if (value.endsWith("ms")) return amount;
  return value.endsWith("s") ? amount * 1000 : 0;
}

/** The nearest data-motion switch wins over the system setting, as the foundation's tokens do. */
function wantsLessMotion(element: Element, systemReduced: boolean): boolean {
  const setting = element.closest("[data-motion]")?.getAttribute("data-motion");
  if (setting === "reduced") return true;
  if (setting === "full") return false;
  return systemReduced;
}

/**
 * Plays the error-nudge recipe on a field's control when a field that was fine is found wrong: on a
 * submit, a blur check or a server answer. It never plays on the first render or while the person
 * types, and a submit that leaves the field wrong plays it again. With reduced motion it does not
 * play, so only the message appears.
 *
 * `ref` points at the control. Call `edited` for a change that fires no input event, such as a
 * stepper press, and `settled` when typing has finished an entry, such as the last box of a code.
 */
export function useErrorNudge(ref: RefObject<HTMLElement | null>, wrong: boolean) {
  const systemReduced = usePrefersReducedMotion();
  // True from a change the person makes until they leave, submit or press Enter. An error that
  // arrives meanwhile is live validation.
  const editing = useRef(false);
  const wasWrong = useRef(wrong);
  const isWrong = useRef(wrong);
  const playedSinceSubmit = useRef(false);
  const reduced = useRef(systemReduced);

  const play = useCallback(() => {
    const element = ref.current;
    playedSinceSubmit.current = true;
    if (!element || typeof element.animate !== "function") return;
    if (wantsLessMotion(element, reduced.current)) return;
    const style = getComputedStyle(element);
    const step = Number.parseFloat(style.getPropertyValue("--merino-enter-y")) || 0;
    element.animate(
      [0, -2, 2, -1, 1, 0].map((n) => ({ transform: `translateX(${n * step}px)` })),
      {
        duration: tokenMs(element, "--merino-dur-slow"),
        easing: style.getPropertyValue("--merino-ease-standard").trim() || "linear",
      },
    );
  }, [ref]);

  useEffect(() => {
    reduced.current = systemReduced;
  }, [systemReduced]);

  useEffect(() => {
    const appeared = wrong && !wasWrong.current;
    wasWrong.current = wrong;
    isWrong.current = wrong;
    if (appeared && !editing.current) play();
  }, [wrong, play]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const control = element.matches("input, textarea")
      ? element
      : element.querySelector("input, textarea");
    const form = (control as HTMLInputElement | null)?.form ?? element.closest("form");
    let afterSubmit: ReturnType<typeof setTimeout> | undefined;

    const onInput = () => {
      editing.current = true;
    };
    const onKeyDown = (event: Event) => {
      if ((event as KeyboardEvent).key === "Enter") editing.current = false;
    };
    const onFocusOut = (event: Event) => {
      const next = (event as FocusEvent).relatedTarget;
      if (!(next instanceof Node) || !element.contains(next)) editing.current = false;
    };
    // The form's own handlers render their answer before the timer runs. An error that was already
    // there, and so did not just appear, is nudged then.
    const onSubmit = () => {
      editing.current = false;
      playedSinceSubmit.current = false;
      clearTimeout(afterSubmit);
      afterSubmit = setTimeout(() => {
        if (isWrong.current && !playedSinceSubmit.current) play();
      });
    };

    element.addEventListener("input", onInput);
    element.addEventListener("keydown", onKeyDown);
    element.addEventListener("focusout", onFocusOut);
    form?.addEventListener("submit", onSubmit);
    return () => {
      clearTimeout(afterSubmit);
      element.removeEventListener("input", onInput);
      element.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("focusout", onFocusOut);
      form?.removeEventListener("submit", onSubmit);
    };
  }, [ref, play]);

  const edited = useCallback(() => {
    editing.current = true;
  }, []);
  const settled = useCallback(() => {
    editing.current = false;
  }, []);
  return { edited, settled };
}
