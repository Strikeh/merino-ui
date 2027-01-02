/** What a popup opened from: an element, a ref or virtual element holding one, or a way to find it. */
export type SurfaceOwner = unknown;

const element = (owner: SurfaceOwner): Element | null => {
  if (typeof owner === "function") return element((owner as () => unknown)());
  if (typeof owner !== "object" || owner === null) return null;
  if ("closest" in owner) return owner as Element;
  if ("current" in owner) return element(owner.current);
  if ("contextElement" in owner) return element(owner.contextElement);
  return null;
};

/** The control that says it opened this popup, by the popup's id or the id of its list. */
const trigger = (popup: HTMLElement): Element | null => {
  const ids = new Set([popup, ...popup.querySelectorAll("[id]")].map((part) => part.id));
  ids.delete("");
  const controls = popup.ownerDocument.querySelectorAll("[aria-controls], [aria-describedby]");
  return (
    [...controls].find(
      (control) =>
        !popup.contains(control) &&
        `${control.getAttribute("aria-controls")} ${control.getAttribute("aria-describedby")}`
          .split(" ")
          .some((id) => ids.has(id)),
    ) ?? null
  );
};

const seen = new WeakSet<HTMLElement>();

/** What an element with no attribute of this name gets, which a popup has to say over a container's. */
const defaults = { "data-surface": "solid", "data-glass": "balanced" } as const;

/**
 * A popup mounts in <body>, outside the region its opener stands in. This gives it that region's
 * `data-surface` and `data-glass`, as a ref on the element that is mounted, so both are there
 * before the popup is first painted and stay while it closes. `owner` is the anchor or trigger
 * where the part knows it; without one the trigger is read from the popup's id.
 */
export function takeOpenerSurface(popup: HTMLElement | null, owner?: SurfaceOwner): void {
  if (!popup) return;
  const first = !seen.has(popup);
  seen.add(popup);
  const given = element(owner);
  // A control that has left the page stands in no region, so asking it would turn the popup solid;
  // and another control that shares the popup is only asked when the popup is new.
  if (given && !given.isConnected && !first) return;
  let opener = (given?.isConnected ? given : null) ?? trigger(popup);
  // A dialog opened by state has no trigger, and the focus is still on what was pressed.
  if (!opener && first) {
    const focused = popup.ownerDocument.activeElement;
    if (focused !== popup.ownerDocument.body) opener = focused;
  }
  if (!opener || popup.contains(opener)) return;
  for (const [name, fallback] of Object.entries(defaults)) {
    const from = opener.closest(`[${name}]`)?.getAttribute(name) ?? fallback;
    const inherited = popup.parentElement?.closest(`[${name}]`)?.getAttribute(name) ?? fallback;
    if (from === inherited) popup.removeAttribute(name);
    else popup.setAttribute(name, from);
  }
}
