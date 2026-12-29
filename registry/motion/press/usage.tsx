"use client";

import "./press.css";

export function Tile({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <button type="button" data-merino-press onClick={onOpen}>
      {title}
    </button>
  );
}
