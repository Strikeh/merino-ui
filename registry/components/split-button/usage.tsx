import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

export function PublishButton({ onPublish }: { onPublish: () => void }) {
  return (
    <SplitButton
      variant="primary"
      onClick={onPublish}
      menu={
        <>
          <Menu.DropdownMenuItem>Publish and notify</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Schedule</Menu.DropdownMenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  );
}
