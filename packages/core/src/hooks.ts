"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Ref,
  type RefCallback,
} from "react";

/** useLayoutEffect on the client, useEffect on the server, which avoids React's SSR warning. */
export const useIsomorphicLayoutEffect =
  typeof document === "undefined" ? useEffect : useLayoutEffect;

export interface ControllableStateOptions<T> {
  value?: T | undefined;
  defaultValue: T;
  onChange?: ((value: T) => void) | undefined;
}

/** State that is controlled when `value` is given and uncontrolled otherwise. */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): [T, (next: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const onChangeRef = useRef(onChange);
  useIsomorphicLayoutEffect(() => {
    onChangeRef.current = onChange;
  });

  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      if (!Object.is(next, current)) onChangeRef.current?.(next);
    },
    [controlled, current],
  );
  return [current, set];
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// matchMedia is missing in some browser-like test environments, such as jsdom; reading no setting
// there keeps every component that animates usable in a consumer's own tests.
function reducedMotionQuery(): MediaQueryList | null {
  return typeof window.matchMedia === "function" ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
}

function subscribeReducedMotion(notify: () => void): () => void {
  const query = reducedMotionQuery();
  if (!query) return () => {};
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** True when the user asked the system for less motion. False on the server or without matchMedia. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => reducedMotionQuery()?.matches ?? false,
    () => false,
  );
}

export type TextDirection = "ltr" | "rtl";

/** Gives `ref` its element, as React would, and returns what takes it back. */
export function fill<T>(ref: Ref<T> | undefined, element: T): () => void {
  if (typeof ref === "function") {
    const release = ref(element);
    return typeof release === "function" ? release : () => void ref(null);
  }
  if (!ref) return () => {};
  ref.current = element;
  return () => {
    ref.current = null;
  };
}

/**
 * The direction an element is laid out in, and the ref to give that element. Base UI takes a direction
 * only from its DirectionProvider and never looks at the page, so an item whose Base UI part turns round
 * with the page passes this direction to a provider of its own. `inherited`, the direction Base UI already
 * has, stands until the element can be read, so a server that knows the direction renders it right. The
 * returned ref also fills `ref`, for an element whose own ref belongs to the caller.
 */
export function useElementDirection<T extends Element = Element>(
  inherited: TextDirection,
  ref?: Ref<T>,
): [direction: TextDirection, ref: RefCallback<T>] {
  const [direction, setDirection] = useState(inherited);
  const setElement = useCallback(
    (element: T | null) => {
      if (!element) return;
      const empty = fill(ref, element);
      const read = () => {
        const { direction: found } = getComputedStyle(element);
        // Empty for an element outside the page, and in jsdom for a direction it takes from its parent.
        if (found === "ltr" || found === "rtl") setDirection(found);
      };
      read();
      // No event tells that a direction changed. It comes from a dir attribute on any element around this one.
      const observer = new MutationObserver(read);
      observer.observe(element.ownerDocument, {
        attributes: true,
        attributeFilter: ["dir"],
        subtree: true,
      });
      return () => {
        observer.disconnect();
        empty();
      };
    },
    [ref],
  );
  return [direction, setElement];
}
