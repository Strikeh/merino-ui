import { Panel } from "../../covers/kit";

export const coverWidth = 280;

export function Cover() {
  return (
    <Panel className="relative flex h-[92px] w-[196px] items-center justify-center overflow-hidden rounded-[16px]">
      <span className="absolute top-2.5 text-[22px] font-semibold text-fg-muted opacity-40 blur-[1.5px]">
        Unsaved
      </span>
      <span className="mt-6 text-[28px] font-semibold tracking-tight">Saved</span>
    </Panel>
  );
}
