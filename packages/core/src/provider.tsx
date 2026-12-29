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

export interface UiProviderProps {
  components?: Partial<UiComponents>;
  children: ReactNode;
}

/** Lets an app swap the link and image components every library item renders. */
export function UiProvider({ components, children }: UiProviderProps) {
  const parent = useContext(UiContext);
  return <UiContext.Provider value={{ ...parent, ...components }}>{children}</UiContext.Provider>;
}

export function useUiComponents(): UiComponents {
  return useContext(UiContext);
}
