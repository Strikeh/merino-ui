import { Icon } from "../../covers/kit";
import { Button } from "../../components/button/button";

const outline = "absolute top-0 left-0 rounded-[11px] border border-dashed border-accent";

export const coverWidth = 320;

export function Cover() {
  return (
    <div className="grid justify-items-start gap-2">
      <Button aria-expanded>Options</Button>
      <div className="relative">
        <div className="grid w-[196px] gap-0.5 rounded-[12px] border border-hairline bg-surface-raised p-1.5 shadow-ui-lg">
          {(["edit", "copy", "archive"] as const).map((icon, n) => (
            <span key={icon} className="flex items-center gap-2.5 px-2.5 py-1.5">
              <Icon name={icon} />
              {["Rename", "Duplicate", "Archive"][n]}
            </span>
          ))}
        </div>
        {/* Its size on the way: every step starts at the corner under the button. */}
        <span className={`${outline} h-[38%] w-[38%] opacity-45`} />
        <span className={`${outline} h-[70%] w-[70%] opacity-75`} />
      </div>
    </div>
  );
}
