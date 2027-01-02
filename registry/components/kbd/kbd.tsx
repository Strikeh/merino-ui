"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode, type Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, shortcutKeys, useKeyNames } from "@merino-ui/core";

export type KbdPlatform = "auto" | "mac" | "windows";
export type KbdVariant = "cap" | "plain";

export interface KbdProps extends Omit<
  useRender.ComponentProps<"kbd">,
  "className" | "style" | "ref" | "children"
> {
  /**
   * The keys of one shortcut, pressed together: "Mod K" or ["Mod", "K"]. Mod, Ctrl, Alt and Shift are
   * drawn as ⌘ ⌃ ⌥ ⇧ on a Mac and as Ctrl, Ctrl, Alt and Shift elsewhere.
   */
  keys?: string | readonly string[];
  /** Whose keys to draw. Auto follows the person's device. Defaults to auto. */
  platform?: KbdPlatform;
  /** Cap draws a key cap per key; plain draws text, for a menu, a button or a tooltip. Defaults to cap. */
  variant?: KbdVariant;
  /** One key, drawn as written on every platform. Used when `keys` is not given. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

// The cap uses the same code type and size as the button's shortcut hint, so a hint in a button and a
// key named in text read as the same key.
const capClass =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-[min(5px,var(--merino-radius-checkbox))] border border-(--merino-control-edge) bg-piece px-1 font-code text-ui-xs leading-none font-normal text-fg-muted shadow-ui-lift";

interface KeyName {
  windows: string;
  mac: string;
  /** What a screen reader says for the Mac symbol. */
  spoken: string;
}

type Written = (key: string) => string;

const control: KeyName = { windows: "Ctrl", mac: "⌃", spoken: "Control" };
const option: KeyName = { windows: "Alt", mac: "⌥", spoken: "Option" };
const keyNames = new Map<string, KeyName>([
  ["mod", { windows: "Ctrl", mac: "⌘", spoken: "Command" }],
  ["ctrl", control],
  ["control", control],
  ["alt", option],
  ["option", option],
  ["shift", { windows: "Shift", mac: "⇧", spoken: "Shift" }],
]);
const keyName = (name: string): KeyName | undefined => keyNames.get(name.toLowerCase());

type Found = Exclude<KbdPlatform, "auto">;

const applePattern = /Mac|iPhone|iPad|iPod/;

function readPlatform(): Found {
  const set = document.documentElement.dataset["platform"];
  if (set === "mac" || set === "windows") return set;
  return applePattern.test(navigator.platform || navigator.userAgent) ? "mac" : "windows";
}

function subscribe(): () => void {
  return () => undefined;
}

// A code font squeezes ⌘ into the width of one letter, so the symbols take the text font. Without a line
// height of their own that font would push the letters beside them down.
function MacSymbol({ children }: { children: string }) {
  return <span className="font-ui leading-none">{children}</span>;
}

function MacKeys({ symbols, spoken }: { symbols: ReactNode; spoken: string }) {
  return (
    <>
      <span aria-hidden="true">{symbols}</span>
      <span className="sr-only">{spoken}</span>
    </>
  );
}

/**
 * The keys of one platform. Until the page hydrates nobody knows which that is, so both are in the
 * markup and data-platform on <html> decides which one shows; without it that is Windows.
 */
function Keys({
  platform,
  windows,
  mac,
}: {
  platform: Found | undefined;
  windows: ReactNode;
  mac: ReactNode;
}) {
  if (platform) return platform === "mac" ? mac : windows;
  return (
    <>
      <span className="[html[data-platform=mac]_&]:hidden">{windows}</span>
      <span className="hidden [html[data-platform=mac]_&]:inline">{mac}</span>
    </>
  );
}

function CapLabel({
  name,
  platform,
  written,
}: {
  name: string;
  platform: Found | undefined;
  written: Written;
}) {
  const key = keyName(name);
  if (!key) return written(name);
  return (
    <Keys
      platform={platform}
      windows={written(key.windows)}
      mac={<MacKeys symbols={<MacSymbol>{key.mac}</MacSymbol>} spoken={written(key.spoken)} />}
    />
  );
}

function PlainLabel({
  names,
  platform,
  written,
}: {
  names: string[];
  platform: Found | undefined;
  written: Written;
}) {
  if (!names.some(keyName)) return names.map(written).join(" ");
  // A Mac writes its symbols against the key they go with: ⌘K, and ⇧⌘P.
  const symbols = names.map((name, index) => {
    const symbol = keyName(name)?.mac;
    if (symbol) return <MacSymbol key={`${name}-${index}`}>{symbol}</MacSymbol>;
    return index < names.length - 1 ? `${written(name)} ` : written(name);
  });
  return (
    <Keys
      platform={platform}
      windows={names.map((name) => written(keyName(name)?.windows ?? name)).join(" ")}
      mac={
        <MacKeys
          symbols={symbols}
          spoken={names.map((name) => written(keyName(name)?.spoken ?? name)).join(" ")}
        />
      }
    />
  );
}

/** The keys of a shortcut, as Mac or as Windows names them. Each key is a cap of its own, or plain text. */
export function Kbd({
  keys,
  platform = "auto",
  variant = "cap",
  className,
  style,
  render,
  children,
  ref,
  ...props
}: KbdProps) {
  const keyNames = useKeyNames();
  const written: Written = (key) => keyNames[key.toLowerCase()] ?? key;
  const device = useSyncExternalStore<Found | undefined>(subscribe, readPlatform, () => undefined);
  const drawn = platform === "auto" ? device : platform;
  const names = keys === undefined ? undefined : shortcutKeys(keys);
  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "kbd",
    "data-variant": variant,
  };
  const look =
    variant === "plain"
      ? "font-code text-ui-xs font-normal whitespace-nowrap"
      : names
        ? "inline-flex items-center gap-1 align-middle font-code text-ui-xs"
        : cn(capClass, "align-middle");
  let content = children;
  if (names)
    content =
      variant === "plain" ? (
        <PlainLabel names={names} platform={drawn} written={written} />
      ) : (
        names.map((name, index) => (
          // A nested kbd per key is how HTML marks a combination of keys pressed together.
          <kbd key={`${name}-${index}`} data-slot="kbd-key" className={capClass}>
            <CapLabel name={name} platform={drawn} written={written} />
          </kbd>
        ))
      );
  return useRender({
    defaultTagName: "kbd",
    render,
    ref,
    props: mergeProps<"kbd">(
      {
        ...hooks,
        style,
        // Relative keeps the words for a screen reader inside the key, so they never widen a page or a
        // scroller the key sits in.
        className: cn("relative select-none", look, className),
        children: content,
      },
      props,
    ),
  });
}
