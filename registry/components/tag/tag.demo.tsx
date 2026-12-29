"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Tag, type TagTone } from "./tag";

const initial: Array<{ name: string; tone: TagTone }> = [
  { name: "Design", tone: "accent" },
  { name: "Q1 launch", tone: "success" },
  { name: "Benelux", tone: "warning" },
];

export function Demo() {
  const [tags, setTags] = useState(initial);
  const list = useRef<HTMLUListElement>(null);

  function remove(index: number) {
    flushSync(() => setTags((current) => current.filter((_, i) => i !== index)));
    // Focus moves to the tag that takes the removed one's place, or the one before it.
    const buttons = list.current?.querySelectorAll<HTMLElement>('[data-slot="tag-remove"]');
    if (!buttons || buttons.length === 0) return;
    buttons[Math.min(index, buttons.length - 1)]?.focus();
  }

  return (
    <div className="grid gap-4">
      <ul ref={list} aria-label="Project labels" className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <li key={tag.name}>
            <Tag dot tone={tag.tone} onRemove={() => remove(index)}>
              {tag.name}
            </Tag>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Tag size="sm">Invoice</Tag>
        <Tag size="sm">Recurring</Tag>
        <Tag size="sm" disabled onRemove={() => undefined}>
          Archived
        </Tag>
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="tag"]',
  hook: "--merino-border",
  property: "border-top-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[aria-label="Remove Design"]' },
  {
    press: "Enter",
    expectHidden: '[aria-label="Remove Design"]',
    expectFocus: '[aria-label="Remove Q1 launch"]',
  },
  { press: "Tab", expectFocus: '[aria-label="Remove Benelux"]' },
];
