"use client";

import { useRef } from "react";
import { useDragGlide } from "./drag-glide";

export function Strip({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const glide = useDragGlide(ref, {
    onMove: ({ x }) => {
      if (ref.current) ref.current.scrollLeft = -x;
    },
  });
  return (
    <div
      ref={ref}
      className="flex gap-3 overflow-x-auto"
      onScroll={(event) => glide.setPosition({ x: -event.currentTarget.scrollLeft, y: 0 })}
    >
      {children}
    </div>
  );
}
