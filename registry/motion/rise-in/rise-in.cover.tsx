import { Lines, swatch } from "../../covers/kit";

export const coverWidth = 400;
export const drawingPart = "div:has(> img)";

export function Cover() {
  return (
    <div className="flex items-start gap-3">
      {[205, 330, 60].map((hue, n) => (
        <div
          key={hue}
          className="w-[98px] rounded-[12px] border border-hairline bg-surface-raised p-2 shadow-ui-lg"
          style={{ opacity: 1 - n * 0.32, translate: `0 ${n * 18 - 14}px` }}
        >
          <img src={swatch(hue)} alt="" className="h-[74px] w-full rounded-[7px] object-cover" />
          <Lines className="mt-3 mb-1.5 gap-2" widths={["84%", "56%"]} />
        </div>
      ))}
    </div>
  );
}
