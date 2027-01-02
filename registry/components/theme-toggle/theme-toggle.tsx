"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { cn, type ControlSize } from "@merino-ui/core";
import { IconButton, type IconButtonProps } from "../icon-button/icon-button";
import { ToggleGroup, ToggleGroupItem } from "../toggle/toggle";

export type ThemeChoice = "system" | "light" | "dark";
export type ThemeToggleLook = "segmented" | "icons" | "cycle";

const choices: ThemeChoice[] = ["system", "light", "dark"];

export interface ThemeToggleLabels extends Record<ThemeChoice, string> {
  /** Names the three segments as a group. */
  group: string;
  /** Name of the cycle look's one button. */
  cycle: (current: string, next: string) => string;
  /** Said after a press on the cycle look's button. */
  changed: (current: string) => string;
}

const defaultLabels: ThemeToggleLabels = {
  system: "System",
  light: "Light",
  dark: "Dark",
  group: "Theme",
  cycle: (current, next) => `Theme: ${current}. Switch to ${next.toLowerCase()}`,
  changed: (current) => `Theme: ${current}`,
};

export interface ThemeToggleProps extends Omit<
  ComponentProps<"div">,
  "className" | "style" | "ref" | "value" | "defaultValue" | "onChange" | "children"
> {
  /** Segmented shows three labelled segments, icons shows three icon segments, cycle is one button. */
  look?: ThemeToggleLook;
  /** Controlled choice. Pair with onValueChange. */
  value?: ThemeChoice;
  /** Initial choice when uncontrolled and nothing is stored. Defaults to system. */
  defaultValue?: ThemeChoice;
  onValueChange?: (value: ThemeChoice) => void;
  /** Where the choice is remembered. Defaults to "merino-theme"; null remembers nothing. */
  storageKey?: string | null;
  /** The element that receives data-theme. Defaults to the html element; null waits, such as for a ref not yet set. */
  target?: HTMLElement | null;
  /** Where the cycle look's tooltip mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: IconButtonProps["container"];
  /** The words of its own, for another language. */
  labels?: Partial<ThemeToggleLabels>;
  size?: ControlSize;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function SunIcon() {
  return (
    <Glyph>
      <circle cx="8" cy="8" r="2.75" />
      <path d="M8 1.5v1.25M8 13.25v1.25M1.5 8h1.25M13.25 8h1.25M3.4 3.4l.9.9M11.7 11.7l.9.9M12.6 3.4l-.9.9M4.3 11.7l-.9.9" />
    </Glyph>
  );
}

function MoonIcon() {
  return (
    <Glyph>
      <path d="M13.25 9.5A5.5 5.5 0 0 1 6.5 2.75a5.5 5.5 0 1 0 6.75 6.75Z" />
    </Glyph>
  );
}

function SystemIcon() {
  return (
    <Glyph>
      <rect x="2" y="3" width="12" height="8" rx="1.5" />
      <path d="M5.5 13.5h5M8 11v2.5" />
    </Glyph>
  );
}

const icons: Record<ThemeChoice, () => ReactNode> = {
  system: SystemIcon,
  light: SunIcon,
  dark: MoonIcon,
};

function subscribeNever(): () => void {
  return () => {};
}

function subscribeStorage(key: string | null, notify: () => void): () => void {
  if (key === null) return () => {};
  const onStorage = (event: StorageEvent): void => {
    if (event.key === key) notify();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

function readChoice(key: string | null): ThemeChoice | null {
  if (key === null) return null;
  try {
    const stored = window.localStorage.getItem(key);
    return isChoice(stored) ? stored : null;
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
    return null;
  }
}

function isChoice(value: unknown): value is ThemeChoice {
  return value === "system" || value === "light" || value === "dark";
}

// The icons share one cell and trade places with the icon-swap recipe's scale, blur and fade.
const swapClass = cn(
  "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
  "data-[active=false]:scale-(--merino-enter-scale) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]",
);

/** Chooses system, light or dark, remembers it, and sets data-theme where the foundation reads it. */
export function ThemeToggle({
  look = "segmented",
  value,
  defaultValue = "system",
  onValueChange,
  storageKey = "merino-theme",
  target,
  container,
  labels: labelsProp,
  size = "md",
  className,
  style,
  ref,
  ...props
}: ThemeToggleProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  // The first render matches the server's; the stored choice and the DOM write come after hydration.
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const stored = useSyncExternalStore(
    (notify) => subscribeStorage(storageKey, notify),
    () => readChoice(storageKey),
    () => null,
  );
  const [picked, setPicked] = useState<ThemeChoice | null>(null);
  const current = value ?? picked ?? stored ?? defaultValue;

  useEffect(() => {
    if (!hydrated || target === null) return;
    const element = target ?? document.documentElement;
    // System is the absence of the attribute, which the foundation answers with the system setting.
    if (current === "system") element.removeAttribute("data-theme");
    else element.setAttribute("data-theme", current);
  }, [hydrated, current, target]);

  function choose(next: ThemeChoice): void {
    setPicked(next);
    if (storageKey !== null) {
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // See above: not remembering is better than failing the press.
      }
    }
    onValueChange?.(next);
  }

  if (look === "cycle") {
    const next = choices[(choices.indexOf(current) + 1) % choices.length] ?? "system";
    return (
      <>
        <IconButton
          ref={ref}
          data-slot="theme-toggle"
          data-look={look}
          data-value={current}
          className={className}
          style={style}
          size={size}
          container={container}
          label={labels.cycle(labels[current], labels[next])}
          onClick={() => choose(next)}
          // The rest are div attributes by type; the cycle look puts them on its button.
          {...(props as object)}
        >
          <span aria-hidden="true" className="inline-grid">
            {choices.map((choice) => {
              const Icon = icons[choice];
              return (
                <span key={choice} data-active={choice === current} className={swapClass}>
                  <Icon />
                </span>
              );
            })}
          </span>
        </IconButton>
        <span role="status" aria-live="polite" className="sr-only">
          {hydrated ? labels.changed(labels[current]) : ""}
        </span>
      </>
    );
  }

  return (
    <ToggleGroup
      ref={ref}
      data-slot="theme-toggle"
      data-look={look}
      data-value={current}
      aria-label={labels.group}
      size={size}
      className={className}
      style={style}
      value={[current]}
      {...props}
      // Pressing the pressed item would clear the group; a theme always has one choice.
      onValueChange={(next) => {
        const picked = next[0];
        if (isChoice(picked)) choose(picked);
      }}
    >
      {choices.map((choice) => {
        const Icon = icons[choice];
        return look === "icons" ? (
          <ToggleGroupItem key={choice} value={choice} iconOnly aria-label={labels[choice]}>
            <Icon />
          </ToggleGroupItem>
        ) : (
          <ToggleGroupItem key={choice} value={choice}>
            <Icon />
            {labels[choice]}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}
