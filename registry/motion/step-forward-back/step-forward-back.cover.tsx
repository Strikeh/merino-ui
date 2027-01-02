import { Lines } from "../../covers/kit";

const sheet = "w-[190px] shrink-0 rounded-[14px] border border-hairline bg-surface-raised p-5";

export const coverWidth = 400;

export function Cover() {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full justify-center gap-4 overflow-hidden mask-[linear-gradient(to_right,transparent_12%,#000_32%,#000_68%,transparent_88%)]">
        <div className={sheet}>
          <Lines className="pt-1" widths={["100%", "80%", "92%"]} />
        </div>
        <div className={`${sheet} shadow-ui-lg`}>
          <p className="text-ui-lg font-semibold">Your team</p>
          <Lines className="mt-3.5" widths={["96%", "72%"]} />
          <span className="mt-5 block h-8 rounded-[8px] bg-accent text-center leading-8 font-medium text-accent-fg">
            Next
          </span>
        </div>
        <div className={sheet}>
          <Lines className="pt-1" widths={["88%", "100%", "64%"]} />
        </div>
      </div>
      <div className="flex gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-accent/40" />
        <span className="h-1.5 w-5 rounded-full bg-accent" />
        <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
      </div>
    </div>
  );
}
