import { Panel } from "../../covers/kit";

/** A digit's column while it turns: the number it leaves above, the one that follows below. */
function Roll({ digits }: { digits: readonly [string, string, string] }) {
  return (
    <span className="grid h-[1.9em] content-center leading-[0.95] mask-[linear-gradient(transparent_4%,#000_40%,#000_60%,transparent_96%)]">
      {digits.map((digit) => (
        <span key={digit}>{digit}</span>
      ))}
    </span>
  );
}

export const coverWidth = 304;
export const drawingPart = "[data-mark]";

export function Cover() {
  return (
    <Panel className="px-7 py-1.5">
      <div className="flex items-center text-[44px] font-semibold tracking-tight tabular-nums">
        <span>1,2</span>
        <Roll digits={["7", "8", "9"]} />
        <Roll digits={["3", "4", "5"]} />
        <span className="ms-3 text-ui-base font-medium tracking-normal text-fg-muted">
          visitors
        </span>
      </div>
    </Panel>
  );
}

export function Drawing() {
  return (
    <Panel className="flex items-center gap-1.5 px-7 py-4">
      {["1", "2", "8", "4"].map((digit, n) => (
        <div
          key={n}
          data-mark={n === 3 ? true : undefined}
          className="grid h-[60px] w-[40px] place-items-center rounded-[8px] border border-hairline bg-surface text-[44px] font-semibold"
        >
          {digit}
        </div>
      ))}
      <span className="ms-3 font-medium text-fg-muted">visitors</span>
    </Panel>
  );
}
