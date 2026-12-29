import { Trail } from "../../covers/kit";

export const coverWidth = 304;

export function Cover() {
  return (
    <div className="grid w-[210px] gap-2">
      <p className="font-medium">Code</p>
      <Trail
        className="justify-items-stretch"
        at={[{ translate: "-16px 0", opacity: 0.22 }, { translate: "13px 0", opacity: 0.4 }, {}]}
      >
        <div className="flex h-10 items-center rounded-[8px] border-[1.5px] border-danger bg-surface-raised px-3.5 font-code tracking-[0.2em] shadow-ui-lg">
          4821
        </div>
      </Trail>
      <p className="text-ui-sm text-danger-text">That code has expired.</p>
    </div>
  );
}
