import { Icon } from "../../covers/kit";

const tile =
  "grid size-14 place-items-center rounded-[14px] border border-hairline bg-surface-raised";

export const coverWidth = 256;

export function Cover() {
  return (
    <div className="flex items-center gap-3">
      <span className={tile}>
        <Icon name="copy" className="size-6" />
      </span>
      <span className={`${tile} relative`}>
        <Icon name="copy" className="size-5 opacity-35 blur-[1.5px]" />
        <Icon name="check" className="absolute size-5 text-success opacity-55 blur-[1px]" />
      </span>
      <span className={`${tile} shadow-ui-lg`}>
        <Icon name="check" className="size-6 text-success" />
      </span>
    </div>
  );
}
