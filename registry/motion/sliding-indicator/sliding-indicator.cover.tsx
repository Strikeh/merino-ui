import { Panel } from "../../covers/kit";

export const coverWidth = 320;

export function Cover() {
  return (
    <Panel className="relative px-5 pt-3 pb-0">
      <div className="flex gap-6 pb-3 font-medium">
        <span className="text-fg-muted">Overview</span>
        <span className="text-accent-text">Activity</span>
        <span className="text-fg-muted">Files</span>
      </div>
      <span className="absolute bottom-0 left-5 h-[3px] w-[142px] rounded-full bg-linear-to-r from-transparent to-accent" />
      <span className="absolute bottom-0 left-[106px] h-[3px] w-[56px] rounded-full bg-accent" />
    </Panel>
  );
}
