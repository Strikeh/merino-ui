import { Icon, Panel } from "../../covers/kit";
import { IconButton } from "./icon-button";

export const coverWidth = 248;

export function Cover() {
  return (
    <Panel className="flex gap-1 rounded-[12px] p-1.5">
      <IconButton label="Edit">
        <Icon name="edit" />
      </IconButton>
      <IconButton label="Copy">
        <Icon name="copy" />
      </IconButton>
      <IconButton label="Share">
        <Icon name="share" />
      </IconButton>
      <IconButton label="Delete">
        <Icon name="trash" />
      </IconButton>
    </Panel>
  );
}
