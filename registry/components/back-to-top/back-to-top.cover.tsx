"use client";

import { useEffect, useRef } from "react";
import { Fade, Lines, Panel } from "../../covers/kit";
import { BackToTop } from "./back-to-top";

export const drawingPart = '[data-slot="back-to-top"]';

export function Cover() {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    page.current?.scrollTo(0, 320);
  }, []);
  return (
    <Panel className="relative h-[152px] w-[288px] overflow-hidden p-0">
      <Fade to="top" from={78} className="h-full">
        <div ref={page} className="h-full overflow-y-auto p-5 [scrollbar-width:none]">
          {Array.from({ length: 8 }, (_, n) => (
            <Lines key={n} className="mb-7" widths={["100%", "92%", "97%", "54%"]} />
          ))}
        </div>
      </Fade>
      <BackToTop target={page} showAfter={40} className="absolute right-4 bottom-4" />
    </Panel>
  );
}
