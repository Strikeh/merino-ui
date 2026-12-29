import { swatch } from "../../covers/kit";

export const coverWidth = 416;

export function Cover() {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full justify-center gap-3.5 overflow-hidden mask-[linear-gradient(to_right,transparent_12%,#000_36%,#000_64%,transparent_88%)]">
        {[330, 60, 205, 150, 270].map((hue) => (
          <img
            key={hue}
            src={swatch(hue)}
            alt=""
            className="h-[128px] w-[104px] shrink-0 rounded-[12px]"
          />
        ))}
      </div>
      {/* The glide itself: even steps while the hand holds on, then shorter and shorter ones. */}
      <svg viewBox="0 0 200 16" className="h-4 w-[200px]" aria-hidden="true">
        {[4, 44, 82, 115, 142, 163, 178, 188].map((x, n) => (
          <circle
            key={x}
            cx={x}
            cy="8"
            r={n === 7 ? 6 : 3}
            className="fill-accent"
            opacity={0.2 + n * 0.11}
          />
        ))}
      </svg>
    </div>
  );
}
