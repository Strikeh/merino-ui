"use client";

import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ImgHTMLAttributes,
  type ReactNode,
} from "react";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
export type ImageProps = ImgHTMLAttributes<HTMLImageElement> & { src: string; alt: string };

export interface UiComponents {
  /** Router link, such as next/link or a React Router adapter. */
  Link: ComponentType<LinkProps>;
  /** Optimised image, such as next/image or a CDN-aware wrapper. */
  Image: ComponentType<ImageProps>;
}

const defaults: UiComponents = {
  Link: ({ href, children, ...rest }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  Image: ({ alt, ...rest }) => <img alt={alt} {...rest} />,
};

const UiContext = createContext<UiComponents>(defaults);

/**
 * The words for keys, by the English name in small letters: { ctrl: "Strg", delete: "Entf" }. Command,
 * control and option are only heard, for the symbols a Mac draws.
 */
export type KeyNames = Readonly<Record<string, string | undefined>>;

// Shortcuts are drawn deep inside buttons, menus and tooltips, so their words come from above, not from a prop
// on each of those.
const KeyNamesContext = createContext<KeyNames>({});

export interface UiProviderProps {
  components?: Partial<UiComponents>;
  /** The words for keys in shortcuts, for another language. A key left out keeps its English name. */
  keyNames?: KeyNames;
  children: ReactNode;
}

/** Lets an app swap the link and image components every library item renders, and name keys in its language. */
export function UiProvider({ components, keyNames, children }: UiProviderProps) {
  const parent = useContext(UiContext);
  const parentKeys = useContext(KeyNamesContext);
  return (
    <UiContext.Provider value={{ ...parent, ...components }}>
      <KeyNamesContext.Provider value={{ ...parentKeys, ...keyNames }}>
        {children}
      </KeyNamesContext.Provider>
    </UiContext.Provider>
  );
}

export function useUiComponents(): UiComponents {
  return useContext(UiContext);
}

export function useKeyNames(): KeyNames {
  return useContext(KeyNamesContext);
}
