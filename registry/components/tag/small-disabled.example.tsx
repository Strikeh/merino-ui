"use client";

import { Tag } from "./tag";

export function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Tag size="sm">Invoice</Tag>
      <Tag size="sm">Recurring</Tag>
      <Tag size="sm" disabled onRemove={() => undefined}>
        Archived
      </Tag>
      <Tag disabled onRemove={() => undefined}>
        Locked label
      </Tag>
    </div>
  );
}
