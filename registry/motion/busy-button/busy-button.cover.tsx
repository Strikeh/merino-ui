import { Trail } from "../../covers/kit";

const dot = "size-2 rounded-full bg-accent-fg";

export const coverWidth = 240;

export function Cover() {
  return (
    <div className="flex h-11 w-36 items-center justify-center gap-2 rounded-[10px] bg-accent shadow-ui-lg">
      <span className={`${dot} opacity-45`} />
      <Trail at={[{ translate: "0 5px" }, { translate: "0 0" }, { translate: "0 -5px" }]}>
        <span className={`block ${dot}`} />
      </Trail>
      <span className={`${dot} opacity-70`} />
    </div>
  );
}
