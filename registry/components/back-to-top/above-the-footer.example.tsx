"use client";

import { useRef } from "react";
import { BackToTop } from "./back-to-top";

const sections = ["Shipping", "Returns", "Payment", "Warranty", "Privacy", "Contact"];

export function Example() {
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <div
      ref={page}
      role="region"
      aria-label="Help centre"
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-72 w-full max-w-md overflow-y-auto rounded-card border border-hairline bg-surface text-ui-sm"
    >
      <article className="grid gap-6 p-4">
        <h3 ref={title} className="text-ui-lg font-medium">
          Help centre
        </h3>
        {sections.map((section) => (
          <section key={section} className="grid gap-1">
            <h4 className="font-medium">{section}</h4>
            <p className="text-fg-muted">
              Answers about {section.toLowerCase()} for orders placed in the web shop.
            </p>
          </section>
        ))}
        {/* Sticky at the end of the article: it follows the view, then rests here, above the footer. */}
        <BackToTop
          target={page}
          focusTarget={title}
          showAfter={120}
          className="sticky right-auto bottom-3 ms-auto flex"
        />
      </article>
      <p className="flex gap-4 border-t border-hairline p-4 text-fg-muted">
        <span>Terms</span>
        <span>Privacy</span>
        <span>Contact</span>
      </p>
    </div>
  );
}
