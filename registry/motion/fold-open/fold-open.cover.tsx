import { Fade, Lines } from "../../covers/kit";

export const drawingPart = "span + div";

export function Cover() {
  return (
    <div className="relative h-[156px] w-[280px]">
      {/* The dashed edge is the full height it unfolds to. */}
      <span className="absolute inset-0 rounded-[14px] border border-dashed border-accent" />
      <div className="absolute inset-x-0 top-0 h-[112px] overflow-hidden rounded-[14px] border border-hairline bg-surface-raised p-4 pb-0 shadow-ui-lg">
        <div className="flex items-center justify-between font-semibold">
          Shipping details
          <svg viewBox="0 0 16 16" className="size-4 rotate-180" fill="none" aria-hidden="true">
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <Fade from={35} className="mt-4 h-[62px]">
          <Lines className="gap-3" widths={["96%", "88%", "93%", "80%"]} />
        </Fade>
      </div>
      <svg
        viewBox="0 0 16 16"
        className="absolute bottom-3.5 left-1/2 size-4 -translate-x-1/2 stroke-accent"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 3v10M4 9.5 8 13l4-3.5" />
      </svg>
    </div>
  );
}
