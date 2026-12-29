import { Icon, Panel } from "../../covers/kit";
import { CopyButton } from "./copy-button";

export const coverWidth = 384;

export function Cover() {
  return (
    <Panel className="flex items-center gap-2 rounded-[12px] py-1.5 pr-1.5 pl-3.5">
      <Icon name="link" className="text-fg-muted" />
      <span className="mr-3 font-medium">harbour.app/join/9d2f</span>
      <CopyButton
        value="https://harbour.app/join/9d2f"
        copyLabel="Copy"
        copiedLabel="Copied"
        failedLabel="Failed"
      />
    </Panel>
  );
}
